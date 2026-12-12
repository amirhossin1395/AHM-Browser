const API_ORIGIN = "https://ahm-browser-api.ahmterra.workers.dev";
const SESSION = "ahm_session", STATE = "ahm_oauth_state";
const COLLECTIONS = new Set(["bookmarks","history","settings","tabs","extensions","vault"]);
const json = (d,s=200,h={}) => new Response(JSON.stringify(d),{status:s,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...h}});
const token = (n=32) => { const b=crypto.getRandomValues(new Uint8Array(n)); return btoa(String.fromCharCode(...b)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,""); };
const hash = async v => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v))),x=>x.toString(16).padStart(2,"0")).join("");
const ck = (n,v,age) => n+"="+v+"; Path=/; Max-Age="+age+"; HttpOnly; Secure; SameSite=Lax";
const getCookie = (r,n) => { for(const p of (r.headers.get("cookie")||"").split(";")){const i=p.indexOf("=");if(i>0&&p.slice(0,i).trim()===n)return p.slice(i+1).trim();}return null; };
const T = v => ({type:"text",value:String(v)}), I = v => ({type:"integer",value:String(Math.trunc(v))}), N = {type:"null"};
const val = v => !v||v.type==="null" ? null : v.type==="integer"||v.type==="float" ? Number(v.value) : v.value??null;
function dbUrl(env){ if(!env.TURSO_URL||!env.TURSO_AUTH_TOKEN)throw Error("turso_not_configured"); return env.TURSO_URL.trim().replace(/^libsql:/,"https:").replace(/\/+$/,""); }
async function query(env,sql,args=[]){
 const r=await fetch(dbUrl(env)+"/v2/pipeline",{method:"POST",headers:{authorization:"Bearer "+env.TURSO_AUTH_TOKEN,"content-type":"application/json"},body:JSON.stringify({baton:null,requests:[{type:"execute",stmt:{sql,args}},{type:"close"}]})});
 if(!r.ok)throw Error("turso_http_"+r.status);
 const d=await r.json(),x=d.results?.[0]; if(!x||x.type!=="ok")throw Error("turso_query_failed");
 const z=x.response?.result||{}; return {rows:(z.rows||[]).map(row=>row.map(val)),changes:z.affected_row_count||0};
}
async function schema(env){
 const sql=[
 "CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, github_user_id TEXT NOT NULL UNIQUE, github_login TEXT NOT NULL, avatar_url TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)",
 "CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, account_id TEXT NOT NULL, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL, revoked_at INTEGER)",
 "CREATE INDEX IF NOT EXISTS sessions_account_idx ON sessions(account_id)",
 "CREATE TABLE IF NOT EXISTS sync_records (account_id TEXT NOT NULL, collection TEXT NOT NULL, record_id TEXT NOT NULL, payload TEXT NOT NULL, revision INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER, PRIMARY KEY(account_id,collection,record_id))",
 "CREATE INDEX IF NOT EXISTS sync_updated_idx ON sync_records(account_id,updated_at,collection,record_id)"
 ].join(";");
 const r=await fetch(dbUrl(env)+"/v2/pipeline",{method:"POST",headers:{authorization:"Bearer "+env.TURSO_AUTH_TOKEN,"content-type":"application/json"},body:JSON.stringify({baton:null,requests:[{type:"sequence",sql},{type:"close"}]})});
 if(!r.ok)throw Error("turso_schema_http_"+r.status); const d=await r.json(); if(d.results?.[0]?.type!=="ok")throw Error("turso_schema_failed");
}
async function who(request,env){
 const a=request.headers.get("authorization")||"",raw=a.startsWith("Bearer ")?a.slice(7):getCookie(request,SESSION);
 if(!raw)return null;
 const r=await query(env,"SELECT a.id,a.github_login,a.avatar_url FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.revoked_at IS NULL AND s.expires_at>?",[T(await hash(raw)),I(Date.now())]);
 return r.rows.length?{id:r.rows[0][0],login:r.rows[0][1],avatar:r.rows[0][2]}:null;
}
function cors(req){const o=req.headers.get("origin"),ok=new Set([API_ORIGIN,"http://localhost:3000","http://localhost:5173","http://127.0.0.1:5173"]);return o&&ok.has(o)?{"access-control-allow-origin":o,"access-control-allow-credentials":"true","vary":"Origin"}:{};}
async function handle(req,env){
 const u=new URL(req.url),p=u.pathname,ch=cors(req);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{...ch,"access-control-allow-methods":"GET, POST, OPTIONS","access-control-allow-headers":"content-type, authorization","access-control-max-age":"86400"}});
 if(p==="/"||p==="/health"||p==="/v1/health")return json({ok:true,service:"AHM Browser API",version:"0.2.0",stage:"account-sync",integrations:{cloudflare:"active",turso:!!(env.TURSO_URL&&env.TURSO_AUTH_TOKEN),github_oauth:!!(env.GITHUB_CLIENT_ID&&env.GITHUB_CLIENT_SECRET)},endpoints:["/auth/github/start","/auth/github/callback","/v1/me","/v1/sync/push","/v1/sync/pull","/v1/auth/logout"]},200,ch);
 if(p==="/auth/github/start"&&req.method==="GET"){
  if(!env.GITHUB_CLIENT_ID||!env.GITHUB_CLIENT_SECRET)return json({ok:false,error:"github_oauth_not_configured",message:"تنظیمات OAuth گیت‌هاب هنوز ثبت نشده است."},503);
  const s=token(32),v=new URL("https://github.com/login/oauth/authorize");v.searchParams.set("client_id",env.GITHUB_CLIENT_ID);v.searchParams.set("redirect_uri",API_ORIGIN+"/auth/github/callback");v.searchParams.set("scope","read:user");v.searchParams.set("state",s);
  return new Response(null,{status:302,headers:{location:v.toString(),"set-cookie":ck(STATE,s,600),"cache-control":"no-store"}});
 }
 if(p==="/auth/github/callback"&&req.method==="GET"){
  const s=u.searchParams.get("state"),saved=getCookie(req,STATE),code=u.searchParams.get("code");
  if(!s||!saved||s!==saved||!code)return json({ok:false,error:"oauth_state_invalid",message:"اعتبارسنجی ورود ناموفق بود. دوباره تلاش کن."},400,{"set-cookie":ck(STATE,"",0)});
  if(!env.GITHUB_CLIENT_ID||!env.GITHUB_CLIENT_SECRET)return json({ok:false,error:"github_oauth_not_configured"},503);
  const tr=await fetch("https://github.com/login/oauth/access_token",{method:"POST",headers:{accept:"application/json","content-type":"application/json"},body:JSON.stringify({client_id:env.GITHUB_CLIENT_ID,client_secret:env.GITHUB_CLIENT_SECRET,code,redirect_uri:API_ORIGIN+"/auth/github/callback"})});
  const td=await tr.json();if(!tr.ok||!td.access_token)return json({ok:false,error:"github_token_exchange_failed"},502);
  const gr=await fetch("https://api.github.com/user",{headers:{authorization:"Bearer "+td.access_token,accept:"application/vnd.github+json","user-agent":"AHM-Browser"}});
  if(!gr.ok)return json({ok:false,error:"github_profile_failed"},502);const gh=await gr.json();if(!gh.id||!gh.login)return json({ok:false,error:"github_profile_invalid"},502);
  await schema(env);const now=Date.now(),newId=crypto.randomUUID();
  await query(env,"INSERT INTO accounts (id,github_user_id,github_login,avatar_url,created_at,updated_at) VALUES (?,?,?,?,?,?) ON CONFLICT(github_user_id) DO UPDATE SET github_login=excluded.github_login,avatar_url=excluded.avatar_url,updated_at=excluded.updated_at",[T(newId),T(gh.id),T(gh.login),T(gh.avatar_url||""),I(now),I(now)]);
  const a=await query(env,"SELECT id FROM accounts WHERE github_user_id=?",[T(gh.id)]);if(!a.rows.length)throw Error("account_create_failed");
  const st=token(48),exp=now+2592000000;await query(env,"INSERT INTO sessions (token_hash,account_id,expires_at,created_at) VALUES (?,?,?,?)",[T(await hash(st)),T(a.rows[0][0]),I(exp),I(now)]);
  return new Response(null,{status:302,headers:{location:API_ORIGIN+"/v1/me","set-cookie":ck(SESSION,st,2592000),"cache-control":"no-store"}});
 }
 if(p==="/v1/me"&&req.method==="GET"){try{const a=await who(req,env);return a?json({ok:true,account:a},200,ch):json({ok:false,error:"unauthorized"},401,ch);}catch(e){return json({ok:false,error:String(e.message||"server_error")},503,ch);}}
 if(p==="/v1/auth/logout"&&req.method==="POST"){try{const a=req.headers.get("authorization")||"",raw=a.startsWith("Bearer ")?a.slice(7):getCookie(req,SESSION);if(raw)await query(env,"UPDATE sessions SET revoked_at=? WHERE token_hash=?",[I(Date.now()),T(await hash(raw))]);return json({ok:true},200,{...ch,"set-cookie":ck(SESSION,"",0)});}catch{return json({ok:false,error:"logout_failed"},503,ch);}}
 if((p==="/v1/sync/push"||p==="/v1/sync/pull")&&req.method==="POST"){
  try{
   const a=await who(req,env);if(!a)return json({ok:false,error:"unauthorized"},401,ch);await schema(env);const b=await req.json();
   if(p.endsWith("/push")){
    if(!Array.isArray(b.records)||b.records.length>100)return json({ok:false,error:"invalid_records"},400,ch);let saved=0;
    for(const x of b.records){if(!x||!COLLECTIONS.has(x.collection)||typeof x.id!=="string"||!x.id||x.id.length>200||typeof x.payload!=="string"||x.payload.length>262144||!Number.isSafeInteger(x.revision)||x.revision<1)return json({ok:false,error:"invalid_record"},400,ch);
     const now=Date.now(),del=x.deleted===true?I(now):N;
     const r=await query(env,"INSERT INTO sync_records (account_id,collection,record_id,payload,revision,updated_at,deleted_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT(account_id,collection,record_id) DO UPDATE SET payload=excluded.payload,revision=excluded.revision,updated_at=excluded.updated_at,deleted_at=excluded.deleted_at WHERE excluded.revision>sync_records.revision",[T(a.id),T(x.collection),T(x.id),T(x.payload),I(x.revision),I(now),del]);saved+=r.changes?1:0;
    }return json({ok:true,accepted:b.records.length,saved},200,ch);
   }
   let cur={t:0,c:"",id:""};if(typeof b.cursor==="string"){try{cur=JSON.parse(atob(b.cursor.replace(/-/g,"+").replace(/_/g,"/")));}catch{return json({ok:false,error:"invalid_cursor"},400,ch);}}
   const limit=Number.isSafeInteger(b.limit)?Math.min(Math.max(b.limit,1),500):200;
   const r=await query(env,"SELECT collection,record_id,payload,revision,updated_at,deleted_at FROM sync_records WHERE account_id=? AND (updated_at>? OR (updated_at=? AND (collection>? OR (collection=? AND record_id>?)))) ORDER BY updated_at,collection,record_id LIMIT ?",[T(a.id),I(cur.t),I(cur.t),T(cur.c),T(cur.c),T(cur.id),I(limit)]);
   const rows=r.rows,tail=rows[rows.length-1],next=tail?btoa(JSON.stringify({t:tail[4],c:tail[0],id:tail[1]})).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,""):b.cursor||null;
   return json({ok:true,records:rows.map(x=>({collection:x[0],id:x[1],payload:x[2],revision:x[3],updatedAt:x[4],deletedAt:x[5]})),nextCursor:next},200,ch);
  }catch(e){return json({ok:false,error:String(e.message||"sync_failed")},503,ch);}
 }
 return json({ok:false,error:"not_found",message:"مسیر موردنظر پیدا نشد."},404,ch);
}
export default {async fetch(req,env){try{return await handle(req,env);}catch(e){return json({ok:false,error:String(e.message||"internal_error")},500);}}};