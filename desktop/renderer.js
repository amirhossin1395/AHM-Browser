let view = document.getElementById("view");
const home = document.getElementById("home");
const address = document.getElementById("address");
const panel = document.getElementById("extensions-panel");
const list = document.getElementById("extensions-list");
const status = document.getElementById("extensions-status");
const securityStatus = document.getElementById("security-status");
const searchSelect = document.getElementById("search-engine");
const languageSelect = document.getElementById("language-select");

const dictionaries = {
  fa: {dir:"rtl",title:"مرورگر AHM",back:"بازگشت",forward:"جلو",reload:"بارگذاری مجدد",address:"جست‌وجو یا نشانی وب را وارد کن",go:"برو",extensions:"افزونه‌ها",newTab:"زبانه جدید",homeTitle:"فراتر از وب‌گردی.",homeDesc:"فضایی ساده و امن‌تر برای کشف وب.",search:"جست‌وجو",homePlaceholder:"در وب جست‌وجو کن یا نشانی سایت را وارد کن",extensionTitle:"مدیریت افزونه‌ها",extensionDesc:"نصب دستی پوشه استخراج‌شده افزونه‌های Manifest V3؛ بدون فروشگاه.",extensionLimit:"در نسخه فعلی، فایل CRX مستقیماً پشتیبانی نمی‌شود و همه APIهای کروم تضمین‌شده نیستند. ZIP را استخراج و پوشه دارای manifest.json را انتخاب کن.",choose:"انتخاب پوشه افزونه",close:"بستن",empty:"هنوز افزونه‌ای نصب نشده است.",remove:"حذف",noPerm:"بدون مجوز اضافی",hosts:"دسترسی سایت",permissions:"مجوزها",version:"نسخه",warning:"هشدار امنیتی",installed:"افزونه نصب شد.",removed:"افزونه حذف شد.",cancelled:"نصب لغو شد.",checking:"در حال بررسی پوشه افزونه...",https:"HTTPS — بررسی گواهی توسط Chromium",http:"اتصال HTTP ناامن",certError:"خطای گواهی SSL؛ اتصال مسدود شد",insecure:"سایت HTTPS ندارد",lang:"زبان",addEngine:"افزودن موتور",enginePrompt:"نام موتور جست‌وجو:",urlPrompt:"نشانی جست‌وجو با %s یا {searchTerms}؛ مانند https://example.com/search?q=%s",engineError:"نشانی موتور باید HTTPS و دارای %s یا {searchTerms} باشد.",engineAdded:"موتور جست‌وجو اضافه شد.",engineExists:"این موتور قبلاً وجود دارد.",secureNote:"نسخه توسعه‌ای؛ امنیت مطلق تضمین نمی‌شود.",saveBookmark:"ذخیره نشانک",bookmarks:"نشانک‌ها",history:"تاریخچه",clearHistory:"پاک‌کردن تاریخچه",noBookmarks:"هنوز نشانکی ذخیره نشده است.",noHistory:"تاریخچه خالی است."},
  en: {dir:"ltr",title:"AHM Browser",back:"Back",forward:"Forward",reload:"Reload",address:"Search or enter address",go:"Go",extensions:"Extensions",newTab:"New tab",homeTitle:"Browse beyond.",homeDesc:"A cleaner, safer place to explore the web.",search:"Search",homePlaceholder:"Search the web or enter a website",extensionTitle:"Extension manager",extensionDesc:"Manually install extracted Manifest V3 extension folders; no store.",extensionLimit:"Direct CRX installation is not supported yet, and Chrome API compatibility is partial. Extract the ZIP and choose the folder containing manifest.json.",choose:"Choose extension folder",close:"Close",empty:"No extensions installed yet.",remove:"Remove",noPerm:"No extra permissions",hosts:"Site access",permissions:"Permissions",version:"Version",warning:"Security warning",installed:"Extension installed.",removed:"Extension removed.",cancelled:"Installation cancelled.",checking:"Inspecting extension folder...",https:"HTTPS — certificate checked by Chromium",http:"Insecure HTTP connection",certError:"SSL certificate error; connection blocked",insecure:"Site does not use HTTPS",lang:"Language",addEngine:"Add engine",enginePrompt:"Search engine name:",urlPrompt:"Search URL with %s or {searchTerms}; e.g. https://example.com/search?q=%s",engineError:"Engine URL must use HTTPS and include %s or {searchTerms}.",engineAdded:"Search engine added.",engineExists:"This engine already exists.",secureNote:"Development build; absolute security is not guaranteed.",saveBookmark:"Save bookmark",bookmarks:"Bookmarks",history:"History",clearHistory:"Clear history",noBookmarks:"No bookmarks saved yet.",noHistory:"History is empty."},
  ar: {dir:"rtl",title:"متصفح AHM",back:"رجوع",forward:"التالي",reload:"إعادة تحميل",address:"ابحث أو أدخل عنواناً",go:"اذهب",extensions:"الإضافات",newTab:"علامة تبويب جديدة",homeTitle:"تصفح آفاقاً جديدة.",homeDesc:"مساحة أنظف وأكثر أماناً لاستكشاف الويب.",search:"بحث",homePlaceholder:"ابحث في الويب أو أدخل موقعاً",extensionTitle:"إدارة الإضافات",extensionDesc:"تثبيت يدوي لمجلدات إضافات Manifest V3 المستخرجة، دون متجر.",extensionLimit:"تثبيت CRX المباشر غير مدعوم حالياً، ودعم واجهات Chrome جزئي. فك ZIP واختر المجلد الذي يحتوي manifest.json.",choose:"اختيار مجلد الإضافة",close:"إغلاق",empty:"لا توجد إضافات مثبتة.",remove:"إزالة",noPerm:"لا توجد أذونات إضافية",hosts:"الوصول إلى المواقع",permissions:"الأذونات",version:"الإصدار",warning:"تحذير أمني",installed:"تم تثبيت الإضافة.",removed:"تمت إزالة الإضافة.",cancelled:"تم إلغاء التثبيت.",checking:"جارٍ فحص مجلد الإضافة...",https:"HTTPS — يتحقق Chromium من الشهادة",http:"اتصال HTTP غير آمن",certError:"خطأ في شهادة SSL؛ تم حظر الاتصال",insecure:"الموقع لا يستخدم HTTPS",lang:"اللغة",addEngine:"إضافة محرك",enginePrompt:"اسم محرك البحث:",urlPrompt:"رابط البحث مع %s أو {searchTerms}",engineError:"يجب أن يكون الرابط HTTPS وأن يحتوي %s أو {searchTerms}.",engineAdded:"تمت إضافة محرك البحث.",engineExists:"هذا المحرك موجود بالفعل.",secureNote:"نسخة تطويرية؛ لا يوجد ضمان للأمان المطلق.",saveBookmark:"حفظ الإشارة المرجعية",bookmarks:"الإشارات المرجعية",history:"السجل",clearHistory:"مسح السجل",noBookmarks:"لا توجد إشارات مرجعية بعد.",noHistory:"السجل فارغ."},
  zh: {dir:"ltr",title:"AHM 浏览器",back:"后退",forward:"前进",reload:"刷新",address:"搜索或输入网址",go:"前往",extensions:"扩展程序",newTab:"新标签页",homeTitle:"探索更广阔的网络。",homeDesc:"更简洁、更安全的网络探索空间。",search:"搜索",homePlaceholder:"搜索网页或输入网址",extensionTitle:"扩展程序管理",extensionDesc:"手动安装已解压的 Manifest V3 扩展文件夹，无应用商店。",extensionLimit:"暂不支持直接安装 CRX，Chrome API 仅部分兼容。请解压 ZIP 并选择含 manifest.json 的文件夹。",choose:"选择扩展文件夹",close:"关闭",empty:"尚未安装扩展程序。",remove:"移除",noPerm:"无额外权限",hosts:"网站访问权限",permissions:"权限",version:"版本",warning:"安全警告",installed:"扩展程序已安装。",removed:"扩展程序已移除。",cancelled:"安装已取消。",checking:"正在检查扩展文件夹…",https:"HTTPS — Chromium 正在验证证书",http:"不安全的 HTTP 连接",certError:"SSL 证书错误；连接已阻止",insecure:"网站未使用 HTTPS",lang:"语言",addEngine:"添加搜索引擎",enginePrompt:"搜索引擎名称：",urlPrompt:"搜索网址需包含 %s 或 {searchTerms}",engineError:"搜索引擎网址必须使用 HTTPS 并包含搜索占位符。",engineAdded:"搜索引擎已添加。",engineExists:"该搜索引擎已存在。",secureNote:"开发版本；不保证绝对安全。",saveBookmark:"保存书签",bookmarks:"书签",history:"历史记录",clearHistory:"清除历史记录",noBookmarks:"尚无书签。",noHistory:"历史记录为空。"},
  fr: {dir:"ltr",title:"Navigateur AHM",back:"Précédent",forward:"Suivant",reload:"Actualiser",address:"Rechercher ou saisir une adresse",go:"Aller",extensions:"Extensions",newTab:"Nouvel onglet",homeTitle:"Explorez plus loin.",homeDesc:"Un espace plus simple et plus sûr pour explorer le Web.",search:"Rechercher",homePlaceholder:"Rechercher sur le Web ou saisir un site",extensionTitle:"Gestionnaire d’extensions",extensionDesc:"Installation manuelle de dossiers Manifest V3 extraits, sans boutique.",extensionLimit:"L’installation directe CRX n’est pas encore prise en charge et les API Chrome sont partiellement compatibles. Extrayez le ZIP et choisissez le dossier contenant manifest.json.",choose:"Choisir le dossier",close:"Fermer",empty:"Aucune extension installée.",remove:"Supprimer",noPerm:"Aucune autorisation supplémentaire",hosts:"Accès aux sites",permissions:"Autorisations",version:"Version",warning:"Avertissement de sécurité",installed:"Extension installée.",removed:"Extension supprimée.",cancelled:"Installation annulée.",checking:"Vérification du dossier…",https:"HTTPS — certificat vérifié par Chromium",http:"Connexion HTTP non sécurisée",certError:"Erreur de certificat SSL ; connexion bloquée",insecure:"Le site n’utilise pas HTTPS",lang:"Langue",addEngine:"Ajouter un moteur",enginePrompt:"Nom du moteur :",urlPrompt:"URL de recherche avec %s ou {searchTerms}",engineError:"L’URL doit utiliser HTTPS et contenir %s ou {searchTerms}.",engineAdded:"Moteur ajouté.",engineExists:"Ce moteur existe déjà.",secureNote:"Version de développement ; sécurité absolue non garantie.",saveBookmark:"Enregistrer le favori",bookmarks:"Favoris",history:"Historique",clearHistory:"Effacer l’historique",noBookmarks:"Aucun favori enregistré.",noHistory:"L’historique est vide."},
  ru: {dir:"ltr",title:"Браузер AHM",back:"Назад",forward:"Вперёд",reload:"Обновить",address:"Поиск или ввод адреса",go:"Перейти",extensions:"Расширения",newTab:"Новая вкладка",homeTitle:"Открывайте больше.",homeDesc:"Более простое и безопасное пространство для веба.",search:"Поиск",homePlaceholder:"Искать в интернете или ввести адрес",extensionTitle:"Менеджер расширений",extensionDesc:"Ручная установка распакованных расширений Manifest V3 без магазина.",extensionLimit:"Прямая установка CRX пока не поддерживается, совместимость с API Chrome частичная. Распакуйте ZIP и выберите папку с manifest.json.",choose:"Выбрать папку расширения",close:"Закрыть",empty:"Расширения ещё не установлены.",remove:"Удалить",noPerm:"Нет дополнительных разрешений",hosts:"Доступ к сайтам",permissions:"Разрешения",version:"Версия",warning:"Предупреждение безопасности",installed:"Расширение установлено.",removed:"Расширение удалено.",cancelled:"Установка отменена.",checking:"Проверка папки расширения…",https:"HTTPS — Chromium проверяет сертификат",http:"Небезопасное HTTP-соединение",certError:"Ошибка SSL-сертификата; соединение заблокировано",insecure:"Сайт не использует HTTPS",lang:"Язык",addEngine:"Добавить поиск",enginePrompt:"Название поисковика:",urlPrompt:"URL поиска с %s или {searchTerms}",engineError:"URL должен использовать HTTPS и содержать %s или {searchTerms}.",engineAdded:"Поисковик добавлен.",engineExists:"Этот поисковик уже существует.",secureNote:"Тестовая версия; абсолютная безопасность не гарантируется.",saveBookmark:"Сохранить закладку",bookmarks:"Закладки",history:"История",clearHistory:"Очистить историю",noBookmarks:"Закладок пока нет.",noHistory:"История пуста."}
};

let language = localStorage.getItem("ahm-language") || "fa";
if (!dictionaries[language]) language = "fa";
let engines = [
  {id:"google",name:"Google",template:"https://www.google.com/search?q=%s"},
  {id:"bing",name:"Bing",template:"https://www.bing.com/search?q=%s"},
  {id:"yahoo",name:"Yahoo",template:"https://search.yahoo.com/search?p=%s"},
  {id:"duckduckgo",name:"DuckDuckGo",template:"https://duckduckgo.com/?q=%s"},
  {id:"wikipedia",name:"Wikipedia",template:"https://{wiki}.wikipedia.org/w/index.php?search=%s"},
  {id:"github",name:"GitHub",template:"https://github.com/search?q=%s"}
];
try {
  const saved = JSON.parse(localStorage.getItem("ahm-custom-engines") || "[]");
  if (Array.isArray(saved)) engines.push(...saved.filter(x => x && typeof x.name === "string" && typeof x.template === "string" && x.id && (x.template.includes("%s") || x.template.includes("{searchTerms}"))));
} catch {}
let selectedEngine = localStorage.getItem("ahm-search-engine") || "google";
function t(key) { return dictionaries[language][key] || dictionaries.en[key] || key; }
function applyLanguage() {
  const d = dictionaries[language];
  document.documentElement.lang = language === "zh" ? "zh-CN" : language;
  document.documentElement.dir = d.dir;
  document.title = t("title");
  document.querySelectorAll("[data-i18n]").forEach(el => { const key = el.dataset.i18n; el.textContent = t(key); });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll("[data-i18n-title]").forEach(el => { el.title = t(el.dataset.i18nTitle); });
  if (view.getURL() && view.getURL() !== "about:blank") setSecurity(view.getURL());
  else securityStatus.textContent = t("secureNote");
}
function renderEngines() {
  searchSelect.replaceChildren();
  for (const e of engines) {
    const opt = document.createElement("option"); opt.value=e.id; opt.textContent=e.name; searchSelect.append(opt);
  }
  if (!engines.some(e=>e.id===selectedEngine)) selectedEngine="google";
  searchSelect.value=selectedEngine;
}
function currentEngine() { return engines.find(e=>e.id===selectedEngine) || engines[0]; }
function searchUrl(query) {
  const engine=currentEngine();
  let template=engine.template;
  if (engine.id==="wikipedia") {
    const wiki = ({fa:"fa",en:"en",ar:"ar",zh:"zh",fr:"fr",ru:"ru"})[language] || "en";
    template=template.replace("{wiki}",wiki);
  }
  return template.replaceAll("%s",encodeURIComponent(query)).replaceAll("{searchTerms}",encodeURIComponent(query));
}
function resolveTarget(value) {
  const text=value.trim();
  if (!text) return "";
  if (/^https?:\/\//i.test(text)) return text;
  if (/^[\w-]+(\.[\w-]+)+([/:?#].*)?$/i.test(text)) return "https://"+text;
  return searchUrl(text);
}
function setSecurity(url) {
  try {
    const u=new URL(url);
    securityStatus.textContent=u.protocol==="https:" ? t("https") : t("http");
    securityStatus.dataset.state=u.protocol==="https:" ? "secure" : "insecure";
  } catch { securityStatus.textContent=t("secureNote"); securityStatus.dataset.state="unknown"; }
}
let lastHistoryURL = "";
function recordHistory(url, title = "") {
  if (window.ahmBrowser?.isPrivate) return;
  if (!(url.startsWith("https://") || url.startsWith("http://")) || url === lastHistoryURL) return;
  lastHistoryURL = url;
  window.ahmBrowser?.core?.request("history.add", { title, url }).catch(() => {});
}
const tabstrip = document.querySelector(".tabstrip");
const tabs = [];
let activeTabId = 0;
let nextTabId = 1;
let restoringTabs = false;
const TAB_SESSION_KEY = "ahm-open-tabs-v1";
const CLOSED_TABS_KEY = "ahm-closed-tabs-v1";
function persistTabs() {
  if (restoringTabs || window.ahmBrowser?.isPrivate) return;
  try {
    const saved = tabs.map(tab => { let url = "about:blank"; try { url = tab.webview.getURL(); } catch {} return { url, title: tab.title }; }).filter(x => x.url === "about:blank" || x.url.startsWith("https://"));
    localStorage.setItem(TAB_SESSION_KEY, JSON.stringify({ tabs: saved, active: Math.max(0, tabs.findIndex(x => x.id === activeTabId)) }));
  } catch {}
}
function rememberClosedTab(tab) {
  if (window.ahmBrowser?.isPrivate) return;
  try {
    const url = tab.webview.getURL();
    if (!url.startsWith("https://")) return;
    const closed = JSON.parse(localStorage.getItem(CLOSED_TABS_KEY) || "[]");
    const next = [{ url, title: tab.title }, ...(Array.isArray(closed) ? closed : [])].slice(0, 10);
    localStorage.setItem(CLOSED_TABS_KEY, JSON.stringify(next));
  } catch {}
}
function restoreClosedTab() {
  if (window.ahmBrowser?.isPrivate) return;
  try {
    const closed = JSON.parse(localStorage.getItem(CLOSED_TABS_KEY) || "[]");
    if (!Array.isArray(closed) || !closed.length) return;
    const [item, ...rest] = closed;
    localStorage.setItem(CLOSED_TABS_KEY, JSON.stringify(rest));
    if (typeof item.url === "string" && item.url.startsWith("https://")) createTab(item.url);
  } catch {}
}
function renderTabButtons() {
  tabstrip.replaceChildren();
  for (const tab of tabs) {
    const wrap = document.createElement("span");
    wrap.className = "tab" + (tab.id === activeTabId ? " active" : "");
    const select = document.createElement("button");
    select.type = "button";
    select.className = "tab-select";
    select.textContent = tab.title || "زبانه جدید";
    select.addEventListener("click", () => activateTab(tab.id));
    const close = document.createElement("button");
    close.type = "button"; close.className = "tab-close"; close.textContent = "×"; close.title = "بستن زبانه";
    close.addEventListener("click", () => closeTab(tab.id));
    wrap.append(select, close); tabstrip.append(wrap);
  }
  const add = document.createElement("button");
  add.type = "button"; add.className = "tab-add"; add.textContent = "+";
  add.title = "زبانه جدید"; add.addEventListener("click", () => createTab());
  tabstrip.append(add);
}
function loadTabUrl(web, url) {
  if (!url || url === "about:blank") return;
  const tab = tabs.find(x => x.webview === web);
  if (!tab || !tab.ready) { if (tab) tab.pendingUrl = url; return; }
  try {
    const result = web.loadURL(url);
    if (result && typeof result.catch === "function") result.catch(error => { if (tab) securityStatus.textContent = "بارگذاری ناموفق: " + error.message; });
  } catch (error) { securityStatus.textContent = "بارگذاری ناموفق: " + error.message; }
}
function attachTabEvents(tab) {
  const web = tab.webview;
  web.addEventListener("found-in-page", event => {
    if (tab.id !== activeTabId) return;
    const result = event.result || {};
    findCount.textContent = result.matches ? (result.activeMatchOrdinal || 0) + " / " + result.matches : "نتیجه‌ای نیست";
  });
  web.addEventListener("dom-ready", () => { tab.ready = true; if (tab.pendingUrl) { const url = tab.pendingUrl; tab.pendingUrl = null; loadTabUrl(web, url); } });
  web.addEventListener("did-navigate", e => {
    if (tab.id !== activeTabId) return;
    address.value = e.url; setSecurity(e.url); persistTabs();
  });
  web.addEventListener("did-navigate-in-page", e => {
    if (tab.id !== activeTabId) return;
    address.value = e.url; setSecurity(e.url); recordHistory(e.url); persistTabs();
  });
  web.addEventListener("page-title-updated", e => {
    tab.title = e.title || "زبانه جدید";
    renderTabButtons();
    if (tab.id === activeTabId) {
      document.title = (e.title || t("title")) + " — " + t("title");
      recordHistory(web.getURL(), e.title || "");
      persistTabs();
    }
  });
  web.addEventListener("did-fail-load", e => {
    if (tab.id === activeTabId && e.errorCode === -200) securityStatus.textContent = t("certError");
  });
}
function activateTab(id) {
  const target = tabs.find(x => x.id === id);
  if (!target) return;
  for (const tab of tabs) tab.webview.style.display = tab.id === id ? "block" : "none";
  activeTabId = id; view = target.webview;
  let url = "about:blank";
  try { url = view.getURL(); } catch {}
  const isHome = !url || url === "about:blank";
  view.style.display = isHome ? "none" : "block";
  home.hidden = !isHome;
  if (isHome) { address.value = ""; securityStatus.textContent = t("secureNote"); }
  else { address.value = url; setSecurity(url); }
  renderTabButtons();
  persistTabs();
}
function createTab(url = "about:blank") {
  const web = document.createElement("webview");
  web.setAttribute("src", "about:blank");
  web.setAttribute("partition", window.ahmBrowser?.isPrivate ? "ahm-private-window" : "persist:ahm-default");
  web.style.display = "none";
  document.querySelector("main").append(web);
  const tab = { id: nextTabId++, webview: web, title: "زبانه جدید", ready: false, pendingUrl: url !== "about:blank" ? url : null };
  tabs.push(tab); attachTabEvents(tab); activateTab(tab.id);
  return tab;
}
function closeTab(id) {
  const index = tabs.findIndex(x => x.id === id);
  if (index < 0) return;
  rememberClosedTab(tabs[index]);
  const [tab] = tabs.splice(index, 1);
  try { tab.webview.stop(); tab.webview.loadURL("about:blank"); } catch {}
  tab.webview.remove();
  if (!tabs.length) { createTab(); return; }
  const next = tabs[Math.max(0, index - 1)];
  activateTab(next.id);
  persistTabs();
}
function navigate(value) {
  let target = resolveTarget(value);
  if (!target) return;
  if (/^http:\/\//i.test(target)) target = target.replace(/^http:/i, "https:");
  address.value = target; home.hidden = true; view.style.display = "block";
  setSecurity(target); loadTabUrl(view, target); persistTabs();
}
const firstTab = { id: nextTabId++, webview: view, title: "زبانه جدید", ready: false };
tabs.push(firstTab); attachTabEvents(firstTab); activateTab(firstTab.id);
function restoreTabSession() {
  if (window.ahmBrowser?.isPrivate) return;
  let saved;
  try { saved = JSON.parse(localStorage.getItem(TAB_SESSION_KEY) || "null"); } catch { return; }
  if (!saved || !Array.isArray(saved.tabs)) return;
  const urls = saved.tabs.slice(0, 12).map(x => x && typeof x.url === "string" ? x.url : "about:blank")
    .filter(url => url === "about:blank" || url.startsWith("https://"));
  if (!urls.length) return;
  restoringTabs = true;
  try {
    firstTab.pendingUrl = urls[0] !== "about:blank" ? urls[0] : null;
    for (const url of urls.slice(1)) createTab(url);
    const target = tabs[Math.min(Number(saved.active) || 0, tabs.length - 1)];
    if (target) activateTab(target.id);
  } finally { restoringTabs = false; persistTabs(); }
}
restoreTabSession();
const findBar = document.createElement("div");
findBar.className = "find-bar";
findBar.hidden = true;
const findInput = document.createElement("input");
findInput.type = "search";
findInput.placeholder = "جست‌وجو در این صفحه";
findInput.setAttribute("aria-label", "جست‌وجو در این صفحه");
const findCount = document.createElement("small");
findCount.textContent = "";
function findOnPage(forward = true) {
  const query = findInput.value;
  if (!query) { try { view.stopFindInPage("clearSelection"); } catch {} findCount.textContent = ""; return; }
  try { view.findInPage(query, { forward, findNext: true, matchCase: false }); }
  catch (error) { findCount.textContent = error.message; }
}
const findPrevious = document.createElement("button");
findPrevious.type = "button"; findPrevious.textContent = "قبلی"; findPrevious.title = "نتیجهٔ قبلی";
findPrevious.addEventListener("click", () => findOnPage(false));
const findNext = document.createElement("button");
findNext.type = "button"; findNext.textContent = "بعدی"; findNext.title = "نتیجهٔ بعدی";
findNext.addEventListener("click", () => findOnPage(true));
const findClose = document.createElement("button");
findClose.type = "button"; findClose.textContent = "×"; findClose.title = "بستن جست‌وجو";
findClose.addEventListener("click", () => { try { view.stopFindInPage("clearSelection"); } catch {} findBar.hidden = true; });
findInput.addEventListener("input", () => findOnPage(true));
findInput.addEventListener("keydown", event => {
  if (event.key === "Enter") { event.preventDefault(); findOnPage(!event.shiftKey); }
  if (event.key === "Escape") { event.preventDefault(); findClose.click(); }
});
findBar.append(findInput, findCount, findPrevious, findNext, findClose);
document.body.append(findBar);
function openFindBar() {
  findBar.hidden = false;
  findInput.focus();
  findInput.select();
}
const commandOverlay = document.createElement("div");
commandOverlay.className = "command-overlay";
commandOverlay.hidden = true;
commandOverlay.setAttribute("role", "dialog");
commandOverlay.setAttribute("aria-modal", "true");
commandOverlay.setAttribute("aria-label", "فرمان سریع AHM");
const commandBox = document.createElement("div");
commandBox.className = "command-box";
const commandInput = document.createElement("input");
commandInput.type = "search";
commandInput.placeholder = "فرمان را جست‌وجو کن…";
commandInput.setAttribute("aria-label", "جست‌وجوی فرمان");
const commandResults = document.createElement("div");
commandResults.className = "command-results";
commandBox.append(commandInput, commandResults);
commandOverlay.append(commandBox);
document.body.append(commandOverlay);
let commandSelection = 0;
let visibleCommands = [];
function closeCommandPalette() { commandOverlay.hidden = true; commandResults.replaceChildren(); }
function commandList() {
  const commands = [
    { label: "زبانهٔ جدید", hint: "Ctrl+T", run: () => createTab() },
    { label: "بستن زبانهٔ فعلی", hint: "Ctrl+W", run: () => closeTab(activeTabId) },
    { label: "رفتن به نوار نشانی", hint: "Ctrl+L", run: () => { address.focus(); address.select(); } },
    { label: "جست‌وجو در صفحه", hint: "Ctrl+F", run: openFindBar }
  ];
  if (!window.ahmBrowser?.isPrivate) {
    commands.push(
      { label: "بازیابی زبانهٔ بسته‌شده", hint: "Ctrl+Shift+T", run: restoreClosedTab },
      { label: "دانلودها", run: () => document.getElementById("downloads-button").click() },
      { label: "پاک‌سازی داده‌های مرور", run: () => document.getElementById("clear-data-button").click() },
      { label: "پنجرهٔ خصوصی", run: () => window.ahmBrowser.privateMode.open() }
    );
    commands.push(
      { label: "نمایش نشانک‌ها", run: () => openDataPanel("bookmarks") },
      { label: "نمایش تاریخچه", run: () => openDataPanel("history") },
      { label: "مدیریت افزونه‌ها", run: () => { dataPanel.hidden = true; downloadsPanel.hidden = true; panel.hidden = false; refreshExtensions(); } }
    );
  }
  return commands;
}
function renderCommandResults() {
  const query = commandInput.value.trim().toLocaleLowerCase();
  visibleCommands = commandList().filter(item => item.label.toLocaleLowerCase().includes(query));
  commandResults.replaceChildren();
  commandSelection = Math.min(commandSelection, Math.max(0, visibleCommands.length - 1));
  visibleCommands.forEach((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "command-result" + (index === commandSelection ? " selected" : "");
    const label = document.createElement("span"); label.textContent = item.label;
    const hint = document.createElement("small"); hint.textContent = item.hint || "اجرا";
    button.append(label, hint);
    button.addEventListener("click", () => { closeCommandPalette(); Promise.resolve().then(item.run).catch(error => { securityStatus.textContent = "اجرای فرمان ناموفق بود: " + error.message; }); });
    commandResults.append(button);
  });
  if (!visibleCommands.length) {
    const empty = document.createElement("p"); empty.textContent = "فرمانی پیدا نشد."; commandResults.append(empty);
  }
}
function openCommandPalette() {
  commandOverlay.hidden = false;
  commandInput.value = "";
  renderCommandResults();
  commandInput.focus();
}
commandOverlay.addEventListener("click", event => { if (event.target === commandOverlay) closeCommandPalette(); });
commandInput.addEventListener("input", () => { commandSelection = 0; renderCommandResults(); });
commandInput.addEventListener("keydown", event => {
  if (event.key === "Escape") { event.preventDefault(); closeCommandPalette(); }
  else if (event.key === "ArrowDown") { event.preventDefault(); commandSelection = Math.min(commandSelection + 1, visibleCommands.length - 1); renderCommandResults(); }
  else if (event.key === "ArrowUp") { event.preventDefault(); commandSelection = Math.max(0, commandSelection - 1); renderCommandResults(); }
  else if (event.key === "Enter" && visibleCommands[commandSelection]) {
    event.preventDefault(); const item = visibleCommands[commandSelection]; closeCommandPalette();
    Promise.resolve(item.run()).catch(error => { securityStatus.textContent = "اجرای فرمان ناموفق بود: " + error.message; });
  }
});
window.addEventListener("keydown", event => {
  if (!event.ctrlKey && !event.metaKey) return;
  const key = event.key.toLowerCase();
  if (key === "k") { event.preventDefault(); commandOverlay.hidden ? openCommandPalette() : closeCommandPalette(); }
  else if (key === "f") { event.preventDefault(); openFindBar(); }
  else if (event.shiftKey && key === "t") { event.preventDefault(); restoreClosedTab(); }
  else if (key === "l") { event.preventDefault(); address.focus(); address.select(); }
  else if (key === "t") { event.preventDefault(); createTab(); }
  else if (key === "w") { event.preventDefault(); closeTab(activeTabId); }
  else if (key === "r") { event.preventDefault(); if (view.getURL() !== "about:blank") view.reload(); }
  else if (key === "tab") { event.preventDefault(); const index = tabs.findIndex(x => x.id === activeTabId); activateTab(tabs[(index + 1) % tabs.length].id); }
  else if (key === "shift" || key === "control") return;
});
document.getElementById("address-form").addEventListener("submit", e => { e.preventDefault(); navigate(address.value); });
document.getElementById("home-form").addEventListener("submit", e => { e.preventDefault(); navigate(document.getElementById("home-query").value); });
document.getElementById("back").addEventListener("click", () => { if (view.canGoBack()) view.goBack(); });
document.getElementById("forward").addEventListener("click", () => { if (view.canGoForward()) view.goForward(); });
document.getElementById("reload").addEventListener("click", () => { if (view.getURL() && view.getURL() !== "about:blank") view.reload(); });
document.getElementById("new-tab").addEventListener("click", () => createTab());
document.querySelectorAll("[data-url]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.url)));
document.getElementById("save-bookmark").addEventListener("click", async () => {
  if (window.ahmBrowser?.isPrivate) { securityStatus.textContent = "نشانک در حالت خصوصی ذخیره نمی‌شود."; return; }
  const url = view.getURL();
  if (!(url.startsWith("https://") || url.startsWith("http://"))) { securityStatus.textContent = t("secureNote"); return; }
  try {
    await window.ahmBrowser.core.request("bookmarks.add", { title: document.title.split(" — ")[0] || new URL(url).hostname, url });
    securityStatus.textContent = "★ " + t("saveBookmark");
  } catch (error) { securityStatus.textContent = error.message; }
});
if (window.ahmBrowser?.security?.onCertificateError) {
  window.ahmBrowser.security.onCertificateError(({host,error}) => {
    securityStatus.textContent = t("certError") + " (" + host + " / " + error + ")";
    securityStatus.dataset.state = "error";
  });
}
function setStatus(message,error=false){status.textContent=message;status.dataset.error=error?"true":"false";}
async function refreshExtensions(){
  try{
    const items=await window.ahmBrowser.extensions.list();list.replaceChildren();
    if(!items.length){const li=document.createElement("li");li.textContent=t("empty");list.append(li);return;}
    for(const item of items){
      const li=document.createElement("li"),details=document.createElement("div");
      const name=document.createElement("strong"),version=document.createElement("small");
      name.textContent=item.name;version.textContent=t("version")+" "+item.version;
      const permissions=document.createElement("small");permissions.textContent=t("permissions")+": "+(item.permissions.length?item.permissions.join(", "):t("noPerm"));
      const hosts=document.createElement("small");hosts.textContent=t("hosts")+": "+(item.hosts.length?item.hosts.slice(0,8).join(", "):t("noPerm"));
      details.append(name,version,permissions,hosts);
      if(item.highRisk.length||item.broad){const warning=document.createElement("small");warning.textContent=t("warning")+": "+[...item.highRisk,...(item.broad?["broad host access"]:[])].join(", ");warning.style.color="#ffb36b";details.append(warning);}
      const remove=document.createElement("button");remove.type="button";remove.textContent=t("remove");
      remove.addEventListener("click",async()=>{try{await window.ahmBrowser.extensions.remove(item.id);setStatus(t("removed"));await refreshExtensions();}catch(error){setStatus(error.message,true);}});
      li.append(details,remove);list.append(li);
    }
  }catch(error){setStatus(error.message,true);}
}
document.getElementById("extensions-button").addEventListener("click",async()=>{panel.hidden=!panel.hidden;if(!panel.hidden)await refreshExtensions();});
document.getElementById("close-extensions").addEventListener("click",()=>{panel.hidden=true;});
document.getElementById("install-extension").addEventListener("click",async()=>{
  try{setStatus(t("checking"));const result=await window.ahmBrowser.extensions.install();if(result.cancelled){setStatus(t("cancelled"));return;}setStatus(t("installed"));await refreshExtensions();}
  catch(error){setStatus(error.message,true);}
});

const dataPanel = document.getElementById("data-panel");
const dataList = document.getElementById("data-list");
const dataTitle = document.getElementById("data-title");
const dataStatus = document.getElementById("data-status");
const clearHistoryButton = document.getElementById("clear-history");
async function openDataPanel(kind) {
  panel.hidden = true;
  dataPanel.hidden = false;
  dataTitle.textContent = kind === "bookmarks" ? t("bookmarks") : t("history");
  clearHistoryButton.hidden = kind !== "history";
  dataList.replaceChildren();
  dataStatus.textContent = "";
  try {
    const items = await window.ahmBrowser.core.request(kind + ".list", {});
    if (!items.length) {
      const li = document.createElement("li");
      li.textContent = t(kind === "bookmarks" ? "noBookmarks" : "noHistory");
      dataList.append(li);
      return;
    }
    for (const item of items) {
      const li = document.createElement("li");
      const details = document.createElement("div");
      const open = document.createElement("button");
      open.type = "button";
      open.textContent = item.title || item.url;
      open.addEventListener("click", () => { dataPanel.hidden = true; navigate(item.url); });
      const url = document.createElement("small");
      url.textContent = item.url;
      details.append(open, url);
      li.append(details);
      if (kind === "bookmarks") {
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = t("remove");
        remove.addEventListener("click", async () => {
          try { await window.ahmBrowser.core.request("bookmarks.remove", { id: item.id }); await openDataPanel("bookmarks"); }
          catch (error) { dataStatus.textContent = error.message; }
        });
        li.append(remove);
      }
      dataList.append(li);
    }
  } catch (error) { dataStatus.textContent = error.message; }
}
document.getElementById("bookmarks-button").addEventListener("click", () => openDataPanel("bookmarks"));
document.getElementById("history-button").addEventListener("click", () => openDataPanel("history"));
document.getElementById("close-data-panel").addEventListener("click", () => { dataPanel.hidden = true; });
clearHistoryButton.addEventListener("click", async () => {
  try { await window.ahmBrowser.core.request("history.clear", {}); await openDataPanel("history"); }
  catch (error) { dataStatus.textContent = error.message; }
});

function addCustomEngine(){
  const name=prompt(t("enginePrompt"));if(!name||!name.trim())return;
  const template=prompt(t("urlPrompt"));if(!template)return;
  try{
    if(!template.includes("%s")&&!template.includes("{searchTerms}"))throw new Error();
    const sample=template.replaceAll("%s","test").replaceAll("{searchTerms}","test");
    const u=new URL(sample);
    if(u.protocol!=="https:"||u.username||u.password||!u.hostname)throw new Error();
    const id="custom-"+crypto.randomUUID();
    if(engines.some(e=>e.name.toLowerCase()===name.trim().toLowerCase())){setStatus(t("engineExists"),true);return;}
    const item={id,name:name.trim(),template};
    engines.push(item);
    const customs=engines.filter(e=>e.id.startsWith("custom-"));
    localStorage.setItem("ahm-custom-engines",JSON.stringify(customs));
    selectedEngine=id;localStorage.setItem("ahm-search-engine",id);renderEngines();setStatus(t("engineAdded"));
  }catch{setStatus(t("engineError"),true);}
}
searchSelect.addEventListener("change",()=>{selectedEngine=searchSelect.value;localStorage.setItem("ahm-search-engine",selectedEngine);});
document.getElementById("add-engine").addEventListener("click",addCustomEngine);
languageSelect.value=language;
languageSelect.addEventListener("change",()=>{language=languageSelect.value;localStorage.setItem("ahm-language",language);applyLanguage();});

const downloadsPanel = document.getElementById("downloads-panel");
const downloadsList = document.getElementById("downloads-list");
const downloadsStatus = document.getElementById("downloads-status");
function renderDownload(item) {
  let li = document.getElementById("download-" + item.id);
  if (!li) { li = document.createElement("li"); li.id = "download-" + item.id; downloadsList.prepend(li); }
  li.replaceChildren();
  const details = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = item.filename || "فایل";
  const progress = document.createElement("small");
  const state = item.state === "completed" ? "تکمیل شد" : item.state === "cancelled" ? "لغو شد" : item.state === "interrupted" ? "متوقف شد" : "در حال دریافت";
  const pct = item.total > 0 ? Math.floor((item.received || 0) * 100 / item.total) : 0;
  progress.textContent = state + (item.total > 0 ? " • " + pct + "%" : "");
  details.append(name, progress); li.append(details);
  if (item.state === "progressing") {
    const cancel = document.createElement("button"); cancel.type = "button"; cancel.textContent = "لغو";
    cancel.addEventListener("click", async () => { try { await window.ahmBrowser.downloads.cancel(item.id); } catch (error) { downloadsStatus.textContent = error.message; } });
    li.append(cancel);
  }
  if (item.state === "completed" && item.path) {
    const show = document.createElement("button"); show.type = "button"; show.textContent = "نمایش فایل";
    show.addEventListener("click", () => window.ahmBrowser.downloads.show(item.id).catch(error => { downloadsStatus.textContent = error.message; }));
    li.append(show);
  }
}
async function refreshDownloads() {
  downloadsList.replaceChildren();
  try {
    const items = await window.ahmBrowser.downloads.list();
    items.sort((a,b) => (b.received || 0) - (a.received || 0));
    if (!items.length) { downloadsStatus.textContent = "هنوز دانلودی ثبت نشده است."; return; }
    downloadsStatus.textContent = ""; items.forEach(renderDownload);
  } catch (error) { downloadsStatus.textContent = error.message; }
}
document.getElementById("downloads-button").addEventListener("click", async () => {
  dataPanel.hidden = true; panel.hidden = true; downloadsPanel.hidden = !downloadsPanel.hidden;
  if (!downloadsPanel.hidden) await refreshDownloads();
});
document.getElementById("close-downloads").addEventListener("click", () => { downloadsPanel.hidden = true; });
window.ahmBrowser.downloads.onUpdated(item => { if (!downloadsPanel.hidden) renderDownload(item); });
document.getElementById("private-button").addEventListener("click", () => window.ahmBrowser.privateMode.open().catch(error => { securityStatus.textContent = error.message; }));
document.getElementById("clear-data-button").addEventListener("click", async () => {
  if (!confirm("کوکی‌ها، حافظهٔ سایت‌ها، کش و تاریخچه پاک شوند؟ این کار از حساب‌های سایت‌ها خارجت می‌کند.")) return;
  try { await window.ahmBrowser.privacy.clearBrowsingData(); securityStatus.textContent = "داده‌های مرور پاک شدند."; }
  catch (error) { securityStatus.textContent = "پاک‌سازی ناموفق بود: " + error.message; }
});

applyLanguage(); renderEngines();
if (window.ahmBrowser?.isPrivate) {
  document.title = "AHM Browser — حالت خصوصی";
  securityStatus.textContent = "حالت خصوصی فعال است؛ تاریخچه و نشانک ذخیره نمی‌شود.";
  document.getElementById("save-bookmark").disabled = true;
  for (const id of ["downloads-button", "private-button", "clear-data-button", "bookmarks-button", "history-button", "extensions-button"]) {
    const control = document.getElementById(id);
    if (control) control.hidden = true;
  }
}
