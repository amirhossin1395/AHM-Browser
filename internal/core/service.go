// © 2026 AHM Browser
package core
import("crypto/rand";"encoding/hex";"encoding/json";"errors";"fmt";"net/url";"os";"path/filepath";"runtime";"strings";"sync";"time")
const(maxBookmarks=5000;maxHistory=10000;maxText=2048)
type Request struct{ID any `json:"id"`;Method string `json:"method"`;Params map[string]any `json:"params"`}
type Response struct{ID any `json:"id"`;Result any `json:"result,omitempty"`;Error string `json:"error,omitempty"`}
type Bookmark struct{ID string `json:"id"`;Title string `json:"title"`;URL string `json:"url"`;CreatedAt time.Time `json:"createdAt"`}
type HistoryEntry struct{ID string `json:"id"`;Title string `json:"title"`;URL string `json:"url"`;VisitedAt time.Time `json:"visitedAt"`}
type diskState struct{Settings map[string]string `json:"settings"`;Bookmarks []Bookmark `json:"bookmarks"`;History []HistoryEntry `json:"history"`}
type Service struct{mu sync.Mutex;filePath string;state diskState}
func Open(dataDir string)(*Service,error){if strings.TrimSpace(dataDir)==""{return nil,errors.New("data directory is required")};if err:=os.MkdirAll(dataDir,0700);err!=nil{return nil,err};s:=&Service{filePath:filepath.Join(dataDir,"ahm-core-data.json"),state:diskState{Settings:map[string]string{},Bookmarks:[]Bookmark{},History:[]HistoryEntry{}}};data,err:=os.ReadFile(s.filePath);if err==nil{if len(data)>16*1024*1024{return nil,errors.New("local data file is too large")};if err:=json.Unmarshal(data,&s.state);err!=nil{return nil,fmt.Errorf("local data file is invalid: %w",err)};if s.state.Settings==nil{s.state.Settings=map[string]string{}};if s.state.Bookmarks==nil{s.state.Bookmarks=[]Bookmark{}};if s.state.History==nil{s.state.History=[]HistoryEntry{}}}else if !os.IsNotExist(err){return nil,err};return s,nil}
func(s *Service)Close()error{s.mu.Lock();defer s.mu.Unlock();return s.saveLocked()}
func(s *Service)Handle(req Request)Response{
 res:=Response{ID:req.ID}
 if req.Method=="file.sha256" {
  result,err:=hashFile(req.Params)
  if err!=nil {res.Error=err.Error();return res}
  res.Result=result
  return res
 }
 s.mu.Lock();defer s.mu.Unlock()
 var result any;var err error
 switch req.Method {
 case "health": result=map[string]any{"name":"AHM Browser Core","version":"0.3.0","status":"ready"}
 case "settings.get": result=s.state.Settings
 case "settings.set": result,err=s.setSetting(req.Params)
 case "bookmarks.list": result=s.state.Bookmarks
 case "bookmarks.add": result,err=s.addBookmark(req.Params)
 case "bookmarks.remove": result,err=s.removeBookmark(req.Params)
 case "history.add": result,err=s.addHistory(req.Params)
 case "history.list": result=s.state.History
 case "history.clear": s.state.History=[]HistoryEntry{};err=s.saveLocked();result=map[string]bool{"success":err==nil}
 default: err=errors.New("unsupported method")
 }
 if err!=nil {res.Error=err.Error();return res}
 res.Result=result
 return res
}
func(s *Service)setSetting(p map[string]any)(any,error){key,ok:=p["key"].(string);if !ok||!validKey(key){return nil,errors.New("invalid setting key")};v,ok:=p["value"].(string);if !ok||len(v)>maxText{return nil,errors.New("invalid setting value")};s.state.Settings[key]=v;if err:=s.saveLocked();err!=nil{return nil,err};return map[string]bool{"success":true},nil}
func(s *Service)addBookmark(p map[string]any)(any,error){title,a:=p["title"].(string);raw,b:=p["url"].(string);if !a||!b||!validText(title,256){return nil,errors.New("invalid bookmark title or URL")};u,err:=validateURL(raw);if err!=nil{return nil,err};for _,v:=range s.state.Bookmarks{if v.URL==u{return v,nil}};if len(s.state.Bookmarks)>=maxBookmarks{return nil,errors.New("bookmark limit reached")};id,err:=newID();if err!=nil{return nil,err};item:=Bookmark{ID:id,Title:strings.TrimSpace(title),URL:u,CreatedAt:time.Now().UTC()};s.state.Bookmarks=append(s.state.Bookmarks,item);if err:=s.saveLocked();err!=nil{return nil,err};return item,nil}
func(s *Service)removeBookmark(p map[string]any)(any,error){id,ok:=p["id"].(string);if !ok||id==""{return nil,errors.New("invalid bookmark ID")};for i,b:=range s.state.Bookmarks{if b.ID==id{s.state.Bookmarks=append(s.state.Bookmarks[:i],s.state.Bookmarks[i+1:]...);if err:=s.saveLocked();err!=nil{return nil,err};return map[string]bool{"success":true},nil}};return nil,errors.New("bookmark not found")}
func(s *Service)addHistory(p map[string]any)(any,error){title,_:=p["title"].(string);raw,ok:=p["url"].(string);if !ok{return nil,errors.New("invalid history URL")};u,err:=validateURL(raw);if err!=nil{return nil,err};if len([]rune(title))>256{title=string([]rune(title)[:256])};id,err:=newID();if err!=nil{return nil,err};item:=HistoryEntry{ID:id,Title:strings.TrimSpace(title),URL:u,VisitedAt:time.Now().UTC()};s.state.History=append([]HistoryEntry{item},s.state.History...);if len(s.state.History)>maxHistory{s.state.History=s.state.History[:maxHistory]};if err:=s.saveLocked();err!=nil{return nil,err};return item,nil}
func validKey(k string)bool{if len(k)==0||len(k)>80{return false};for _,r:=range k{if !(r=='.'||r=='-'||r=='_'||r>='a'&&r<='z'||r>='A'&&r<='Z'||r>='0'&&r<='9'){return false}};return true}
func validText(v string,n int)bool{return strings.TrimSpace(v)!=""&&len(v)<=n}
func validateURL(raw string)(string,error){if len(raw)>maxText{return "",errors.New("URL is too long")};u,err:=url.Parse(strings.TrimSpace(raw));if err!=nil||(u.Scheme!="https"&&u.Scheme!="http")||u.Host==""||u.User!=nil{return "",errors.New("only valid HTTP or HTTPS URLs are accepted")};return u.String(),nil}
func newID()(string,error){b:=make([]byte,16);if _,err:=rand.Read(b);err!=nil{return "",err};return hex.EncodeToString(b),nil}
func(s *Service)saveLocked()error{data,err:=json.MarshalIndent(s.state,"","  ");if err!=nil{return err};tmp:=s.filePath+".tmp";if err:=os.WriteFile(tmp,data,0600);err!=nil{return err};if runtime.GOOS!="windows"{if err:=os.Rename(tmp,s.filePath);err!=nil{_ = os.Remove(tmp);return err};return nil};backup:=s.filePath+".bak";_ = os.Remove(backup);if _,err:=os.Stat(s.filePath);err==nil{if err:=os.Rename(s.filePath,backup);err!=nil{_ = os.Remove(tmp);return err}};if err:=os.Rename(tmp,s.filePath);err!=nil{_ = os.Rename(backup,s.filePath);_ = os.Remove(tmp);return err};_ = os.Remove(backup);return nil}