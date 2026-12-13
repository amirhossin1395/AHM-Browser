let view = null;
const browserHost = document.getElementById("browser-host");
const tabStrip = document.getElementById("tabstrip");
const profileSelect = document.getElementById("profile-select");
const groupSelect = document.getElementById("tab-group-select");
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
  const active = currentTab();
  if (active && active.url && active.url !== "about:blank") setSecurity(active.url);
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
let profiles = [];
let groups = [];
let tabs = [];
let activeProfileId = "";
let activeTabId = "";
let selectedGroupId = "default";
let restoringTabs = false;
let savedTabState = null;
try {
  const savedProfiles = JSON.parse(localStorage.getItem("ahm-profiles") || "[]");
  if (Array.isArray(savedProfiles)) profiles = savedProfiles.filter(p => p && /^[a-z0-9-]{8,64}$/.test(p.id) && typeof p.name === "string").slice(0, 20);
} catch {}
if (!profiles.some(p => p.id === "default00000000")) profiles.unshift({ id: "default00000000", name: "شخصی" });
try {
  const savedGroups = JSON.parse(localStorage.getItem("ahm-tab-groups") || "[]");
  if (Array.isArray(savedGroups)) groups = savedGroups.filter(g => g && /^[a-z0-9-]{8,64}$/.test(g.id) && typeof g.name === "string").slice(0, 50);
} catch {}
function persistProfiles() { localStorage.setItem("ahm-profiles", JSON.stringify(profiles)); }
function persistGroups() { localStorage.setItem("ahm-tab-groups", JSON.stringify(groups)); }
function persistTabs() {
  if (restoringTabs) return;
  try {
    localStorage.setItem("ahm-tabs", JSON.stringify({
      activeIndex: Math.max(0, tabs.findIndex(tab => tab.id === activeTabId)),
      tabs: tabs.slice(0, 50).map(tab => ({
        profileId: tab.profileId, groupId: tab.groupId || "default",
        url: tab.url || "about:blank", title: String(tab.title || "زبانه جدید").slice(0, 160)
      }))
    }));
  } catch {}
}
try {
  const saved = JSON.parse(localStorage.getItem("ahm-tabs") || "null");
  if (saved && Array.isArray(saved.tabs)) {
    savedTabState = {
      activeIndex: Number.isInteger(saved.activeIndex) ? saved.activeIndex : 0,
      tabs: saved.tabs.filter(tab => tab && typeof tab.profileId === "string" &&
        typeof tab.url === "string" && (tab.url === "about:blank" || (() => {
          try { const u = new URL(tab.url); return (u.protocol === "https:" || u.protocol === "http:") && !u.username && !u.password; }
          catch { return false; }
        })())).slice(0, 50)
    };
  }
} catch {}
function currentProfile() { return profiles.find(p => p.id === activeProfileId) || profiles[0]; }
function currentTab() { return tabs.find(t => t.id === activeTabId) || null; }
function profilePartition(id) { return "persist:ahm-profile-" + id; }

function renderProfiles() {
  profileSelect.replaceChildren();
  for (const profile of profiles) {
    const option = document.createElement("option");
    option.value = profile.id;
    option.textContent = profile.name;
    profileSelect.append(option);
  }
  profileSelect.value = activeProfileId;
}
function renderGroups() {
  groupSelect.replaceChildren();
  const defaultOption = document.createElement("option");
  defaultOption.value = "default";
  defaultOption.textContent = "بدون گروه";
  groupSelect.append(defaultOption);
  for (const group of groups) {
    const option = document.createElement("option");
    option.value = group.id;
    option.textContent = group.name;
    groupSelect.append(option);
  }
  groupSelect.value = selectedGroupId;
}
function renderTabs() {
  tabStrip.replaceChildren();
  const visibleTabs = tabs.filter(tab => tab.profileId === activeProfileId);
  for (const tab of visibleTabs) {
    const item = document.createElement("div");
    item.className = "tab-item" + (tab.id === activeTabId ? " active" : "");
    const activate = document.createElement("button");
    activate.type = "button";
    activate.className = "tab";
    const group = groups.find(g => g.id === tab.groupId);
    activate.textContent = (tab.title || "زبانه جدید") + (group ? " · " + group.name : "");
    activate.title = tab.url || "about:blank";
    activate.addEventListener("click", () => activateTab(tab.id));
    const close = document.createElement("button");
    close.type = "button";
    close.className = "tab-close";
    close.textContent = "×";
    close.title = "بستن تب";
    close.addEventListener("click", () => closeTab(tab.id));
    item.append(activate, close);
    tabStrip.append(item);
  }
}
function activateTab(id) {
  const tab = tabs.find(item => item.id === id);
  if (!tab) return;
  activeTabId = id;
  activeProfileId = tab.profileId;
  selectedGroupId = tab.groupId || "default";
  view = tab.webview;
  for (const item of tabs) item.webview.style.display = item.id === id ? "flex" : "none";
  home.hidden = !!(tab.url && tab.url !== "about:blank");
  if (home.hidden) browserHost.style.display = "flex";
  else browserHost.style.display = "none";
  address.value = tab.url && tab.url !== "about:blank" ? tab.url : "";
  securityStatus.textContent = tab.url && tab.url.startsWith("https:") ? t("https") : t("secureNote");
  securityStatus.dataset.state = tab.url && tab.url.startsWith("https:") ? "secure" : "unknown";
  renderProfiles();
  renderGroups();
  renderTabs();
  persistTabs();
}
function createTab(profileId = activeProfileId, groupId = selectedGroupId) {
  if (tabs.length >= 50) { securityStatus.textContent = "حداکثر ۵۰ زبانه قابل نگهداری است."; return null; }
  const profile = profiles.find(p => p.id === profileId);
  if (!profile) throw new Error("پروفایل انتخاب‌شده وجود ندارد.");
  const webview = document.createElement("webview");
  webview.setAttribute("partition", profilePartition(profile.id));
  webview.setAttribute("src", "about:blank");
  webview.style.width = "100%";
  webview.style.height = "100%";
  webview.style.display = "none";
  webview.style.flex = "1";
  browserHost.append(webview);
  const tab = { id: crypto.randomUUID(), profileId: profile.id, groupId: groupId || "default", title: "زبانه جدید", url: "about:blank", webview };
  tabs.push(tab);
  webview.addEventListener("did-navigate", event => {
    tab.url = event.url;
    if (tab.id === activeTabId) { address.value = event.url; setSecurity(event.url); }
    renderTabs();
    persistTabs();
  });
  webview.addEventListener("did-navigate-in-page", event => {
    tab.url = event.url;
    if (tab.id === activeTabId) { address.value = event.url; setSecurity(event.url); }
    recordHistory(event.url, tab.title);
    renderTabs();
    persistTabs();
  });
  webview.addEventListener("page-title-updated", event => {
    tab.title = event.title || tab.title;
    recordHistory(tab.url, tab.title);
    renderTabs();
    persistTabs();
    if (tab.id === activeTabId) document.title = tab.title + " — AHM Browser";
  });
  webview.addEventListener("did-fail-load", event => {
    if (tab.id === activeTabId && event.errorCode === -200) {
      securityStatus.textContent = t("certError");
      securityStatus.dataset.state = "error";
    }
  });
  activateTab(tab.id);
  return tab;
}
function closeTab(id) {
  const index = tabs.findIndex(tab => tab.id === id);
  if (index < 0) return;
  const [tab] = tabs.splice(index, 1);
  try { tab.webview.remove(); } catch {}
  if (activeTabId === id) {
    const next = tabs.find(item => item.profileId === activeProfileId) || tabs.find(item => item.profileId === profiles[0].id);
    if (next) activateTab(next.id);
    else createTab(activeProfileId, selectedGroupId);
  } else renderTabs();
  persistTabs();
}
function recordHistory(url, title = "") {
  if (!(url.startsWith("https://") || url.startsWith("http://"))) return;
  window.ahmBrowser?.core?.request("history.add", { title, url }).catch(() => {});
}
async function navigate(value) {
  let target = resolveTarget(value);
  if (!target) return;
  if (/^http:\/\//i.test(target)) target = target.replace(/^http:/i, "https:");
  try {
    const inspection = await window.ahmBrowser.linkGuard.inspect(target);
    if (!inspection.safeToOpen) {
      securityStatus.textContent = "AHM LinkGuard: " + inspection.findings.join(" ");
      securityStatus.dataset.state = "error";
      return;
    }
    if (inspection.findings.length) {
      const details = inspection.findings.map(item => "• " + item).join("\n");
      const warning = inspection.risk === "high" ? "هشدار جدی AHM LinkGuard" : "هشدار AHM LinkGuard";
      if (!confirm(warning + "\n\n" + inspection.hostname + "\n\n" + details + "\n\nفقط در صورتی ادامه بده که به نشانی اعتماد داری.")) {
        securityStatus.textContent = "AHM LinkGuard: بازکردن نشانی لغو شد.";
        securityStatus.dataset.state = "error";
        return;
      }
    }
  } catch (error) {
    securityStatus.textContent = "AHM LinkGuard در دسترس نیست: " + error.message;
    securityStatus.dataset.state = "error";
    return;
  }
  const tab = currentTab();
  if (!tab) return;
  tab.url = target;
  address.value = target;
  home.hidden = true;
  browserHost.style.display = "block";
  setSecurity(target);
  persistTabs();
  tab.webview.loadURL(target);
}
document.getElementById("address-form").addEventListener("submit", event => { event.preventDefault(); navigate(address.value); });
document.getElementById("home-form").addEventListener("submit", event => { event.preventDefault(); navigate(document.getElementById("home-query").value); });
document.getElementById("back").addEventListener("click", () => { if (view && view.canGoBack()) view.goBack(); });
document.getElementById("forward").addEventListener("click", () => { if (view && view.canGoForward()) view.goForward(); });
document.getElementById("reload").addEventListener("click", () => { if (view && view.getURL() && view.getURL() !== "about:blank") view.reload(); });
document.getElementById("new-tab").addEventListener("click", () => createTab(activeProfileId, selectedGroupId));
document.querySelectorAll("[data-url]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.url)));
document.getElementById("new-profile").addEventListener("click", () => {
  if (profiles.length >= 20) { securityStatus.textContent = "حداکثر ۲۰ پروفایل قابل ساخت است."; return; }
  const name = prompt("نام پروفایل جدید:");
  if (!name || !name.trim()) return;
  const profile = { id: crypto.randomUUID(), name: name.trim().slice(0, 32) };
  profiles.push(profile);
  persistProfiles();
  activeProfileId = profile.id;
  selectedGroupId = "default";
  renderProfiles();
  createTab(profile.id, "default");
});
profileSelect.addEventListener("change", () => {
  activeProfileId = profileSelect.value;
  const tab = tabs.find(item => item.profileId === activeProfileId);
  if (tab) activateTab(tab.id);
  else createTab(activeProfileId, "default");
});
document.getElementById("new-tab-group").addEventListener("click", () => {
  if (groups.length >= 50) { securityStatus.textContent = "حداکثر ۵۰ گروه تب قابل ساخت است."; return; }
  const name = prompt("نام گروه تب‌ها:");
  if (!name || !name.trim()) return;
  const group = { id: crypto.randomUUID(), name: name.trim().slice(0, 32) };
  groups.push(group);
  persistGroups();
  selectedGroupId = group.id;
  const tab = currentTab();
  if (tab) tab.groupId = group.id;
  renderGroups();
  persistTabs();
  renderTabs();
});
groupSelect.addEventListener("change", () => {
  selectedGroupId = groupSelect.value;
  const tab = currentTab();
  if (tab) tab.groupId = selectedGroupId;
  renderTabs();
  persistTabs();
});
document.getElementById("save-bookmark").addEventListener("click", async () => {
  const url = view && view.getURL();
  if (!url || !(url.startsWith("https://") || url.startsWith("http://"))) { securityStatus.textContent = t("secureNote"); return; }
  try { await window.ahmBrowser.core.request("bookmarks.add", { title: currentTab()?.title || new URL(url).hostname, url }); securityStatus.textContent = "★ " + t("saveBookmark"); }
  catch (error) { securityStatus.textContent = error.message; }
});
if (window.ahmBrowser?.security?.onCertificateError) {
  window.ahmBrowser.security.onCertificateError(({host,error}) => {
    securityStatus.textContent = t("certError") + " (" + host + " / " + error + ")";
    securityStatus.dataset.state = "error";
  });
}
async function restoreTabs() {
  restoringTabs = true;
  const saved = savedTabState?.tabs || [];
  if (!saved.length) {
    createTab("default00000000", "default");
  } else {
    for (const item of saved) {
      const profileId = profiles.some(profile => profile.id === item.profileId) ? item.profileId : "default00000000";
      const groupId = groups.some(group => group.id === item.groupId) ? item.groupId : "default";
      const tab = createTab(profileId, groupId);
      if (!tab) continue;
      tab.title = typeof item.title === "string" ? item.title.slice(0, 160) : "زبانه جدید";
      if (item.url && item.url !== "about:blank") await navigate(item.url);
    }
    const active = tabs[Math.min(Math.max(0, savedTabState.activeIndex), tabs.length - 1)];
    if (active) activateTab(active.id);
  }
  restoringTabs = false;
  persistTabs();
  renderProfiles();
  renderGroups();
}
restoreTabs().catch(error => { restoringTabs = false; securityStatus.textContent = "بازیابی زبانه‌ها ناموفق بود: " + error.message; createTab("default00000000", "default"); });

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
languageSelect.addEventListener("change",()=>{language=languageSelect.value;localStorage.setItem("ahm-language",language);applyLanguage();renderEngines();});
applyLanguage();renderEngines();


const vaultPanel = document.getElementById("vault-panel");
const vaultList = document.getElementById("vault-list");
const vaultStatus = document.getElementById("vault-status");
const vaultForm = document.getElementById("vault-form");

const vaultUnlockForm = document.getElementById("vault-unlock-form");
const vaultMasterPassword = document.getElementById("vault-master-password");
const vaultLockButton = document.getElementById("vault-lock-button");
const vaultUnlockButton = document.getElementById("vault-unlock-button");

async function refreshVault() {
  vaultList.replaceChildren();
  const state = await window.ahmBrowser.vault.status();
  vaultUnlockForm.hidden = state.unlocked;
  vaultForm.hidden = !state.unlocked;
  vaultLockButton.hidden = !state.unlocked;
  if (!state.unlocked) {
    vaultUnlockButton.textContent = state.configured ? "بازکردن خزانه" : "ساخت خزانهٔ جدید";
    vaultStatus.textContent = state.configured
      ? "خزانه قفل است. برای دسترسی، گذرواژهٔ اصلی را وارد کن."
      : "هنوز خزانه‌ای ساخته نشده است. یک گذرواژهٔ اصلی قوی انتخاب کن.";
    return;
  }
  const entries = await window.ahmBrowser.vault.list();
  if (!entries.length) {
    const empty = document.createElement("li");
    empty.textContent = "هنوز رمزی ذخیره نشده است.";
    vaultList.append(empty);
    vaultStatus.textContent = "خزانه باز است و داده‌ها با AES-256-GCM رمزگذاری می‌شوند.";
    return;
  }
  for (const entry of entries) {
    const li = document.createElement("li");
    const details = document.createElement("div");
    const site = document.createElement("strong");
    site.textContent = entry.origin;
    const user = document.createElement("small");
    user.textContent = entry.username;
    details.append(site, user);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "حذف";
    remove.addEventListener("click", async () => {
      if (!confirm("این ورودی از AHM Vault حذف شود؟")) return;
      try {
        await window.ahmBrowser.vault.remove(entry.id);
        await refreshVault();
      } catch (error) { vaultStatus.textContent = error.message; }
    });
    li.append(details, remove);
    vaultList.append(li);
  }
  vaultStatus.textContent = entries.length + " ورودی رمزگذاری‌شده در خزانه موجود است.";
}

document.getElementById("vault-button").addEventListener("click", async () => {
  panel.hidden = true;
  dataPanel.hidden = true;
  shieldPanel.hidden = true;
  vaultPanel.hidden = !vaultPanel.hidden;
  if (!vaultPanel.hidden) {
    try { await refreshVault(); }
    catch (error) { vaultStatus.textContent = error.message; }
  }
});
document.getElementById("close-vault").addEventListener("click", () => { vaultPanel.hidden = true; });
vaultUnlockForm.addEventListener("submit", async event => {
  event.preventDefault();
  vaultUnlockButton.disabled = true;
  try {
    await window.ahmBrowser.vault.unlock(vaultMasterPassword.value);
    vaultMasterPassword.value = "";
    await refreshVault();
  } catch (error) {
    vaultMasterPassword.value = "";
    vaultStatus.textContent = error.message;
  } finally { vaultUnlockButton.disabled = false; }
});
vaultLockButton.addEventListener("click", async () => {
  try {
    await window.ahmBrowser.vault.lock();
    await refreshVault();
  } catch (error) { vaultStatus.textContent = error.message; }
});
vaultForm.addEventListener("submit", async event => {
  event.preventDefault();
  const origin = document.getElementById("vault-origin").value.trim();
  const username = document.getElementById("vault-username").value.trim();
  const passwordInput = document.getElementById("vault-password");
  const password = passwordInput.value;
  try {
    await window.ahmBrowser.vault.add({ origin, username, password });
    vaultForm.reset();
    passwordInput.value = "";
    vaultStatus.textContent = "ورودی با رمزنگاری AES-256-GCM ذخیره شد.";
    await refreshVault();
  } catch (error) {
    passwordInput.value = "";
    vaultStatus.textContent = error.message;
  }
});

const shieldPanel = document.getElementById("shield-panel");
const shieldEnabled = document.getElementById("shield-enabled");
const shieldStatus = document.getElementById("shield-status");
const shieldUpdateButton = document.getElementById("update-shield");

async function refreshShield() {
  const state = await window.ahmBrowser.shield.status();
  shieldEnabled.checked = state.enabled;
  const updated = state.updatedAt ? new Date(state.updatedAt).toLocaleString() : "فهرست داخلی";
  shieldStatus.textContent = (state.enabled ? "فعال" : "غیرفعال") +
    " • " + state.domainCount + " دامنه • " + state.source + " • " + updated;
}

document.getElementById("shield-button").addEventListener("click", async () => {
  panel.hidden = true;
  dataPanel.hidden = true;
  vaultPanel.hidden = true;
  shieldPanel.hidden = !shieldPanel.hidden;
  if (!shieldPanel.hidden) {
    try { await refreshShield(); }
    catch (error) { shieldStatus.textContent = error.message; }
  }
});
document.getElementById("close-shield").addEventListener("click", () => { shieldPanel.hidden = true; });
shieldEnabled.addEventListener("change", async () => {
  shieldEnabled.disabled = true;
  try { await window.ahmBrowser.shield.setEnabled(shieldEnabled.checked); await refreshShield(); }
  catch (error) { shieldStatus.textContent = error.message; shieldEnabled.checked = !shieldEnabled.checked; }
  finally { shieldEnabled.disabled = false; }
});
shieldUpdateButton.addEventListener("click", async () => {
  shieldUpdateButton.disabled = true;
  shieldStatus.textContent = "در حال دریافت و بررسی فهرست EasyPrivacy...";
  try {
    const state = await window.ahmBrowser.shield.update();
    await refreshShield();
    shieldStatus.textContent += " • فهرست با موفقیت به‌روزرسانی شد.";
  } catch (error) { shieldStatus.textContent = "به‌روزرسانی انجام نشد: " + error.message; }
  finally { shieldUpdateButton.disabled = false; }
});

const readerPanel = document.getElementById("reader-panel");
const readerTitle = document.getElementById("reader-title");
const readerSource = document.getElementById("reader-source");
const readerContent = document.getElementById("reader-content");
const readerStatus = document.getElementById("reader-status");
let readerFontSize = 18;

function renderReaderArticle(data) {
  readerTitle.textContent = data.title || "حالت مطالعه";
  readerSource.textContent = data.url || "";
  readerContent.replaceChildren();
  const heading = document.createElement("h1");
  heading.textContent = data.title || "بدون عنوان";
  readerContent.append(heading);
  for (const paragraph of data.paragraphs || []) {
    if (!paragraph || !paragraph.trim()) continue;
    const p = document.createElement("p");
    p.textContent = paragraph;
    readerContent.append(p);
  }
  readerContent.style.fontSize = readerFontSize + "px";
  readerStatus.textContent = (data.paragraphs || []).length
    ? "متن صفحه استخراج شد. محتوای اصلی سایت تغییر نکرده است."
    : "متن قابل‌خواندن کافی در این صفحه پیدا نشد.";
}

document.getElementById("reader-button").addEventListener("click", async () => {
  const tab = currentTab();
  if (!tab || !tab.webview || !tab.url || !/^https?:/i.test(tab.url)) {
    readerPanel.hidden = false;
    readerStatus.textContent = "ابتدا یک صفحهٔ وب باز کن.";
    return;
  }
  readerPanel.hidden = false;
  readerStatus.textContent = "در حال استخراج متن قابل‌خواندن صفحه...";
  try {
    const data = await tab.webview.executeJavaScript(`(() => {
      const selectors = ["article", "main", '[role="main"]'];
      let root = null;
      let best = 0;
      for (const selector of selectors) {
        for (const node of document.querySelectorAll(selector)) {
          const score = (node.innerText || "").trim().length;
          if (score > best) { best = score; root = node; }
        }
      }
      root = root || document.body;
      const title = (document.querySelector("meta[property='og:title']")?.content || document.title || "").slice(0, 300);
      const raw = (root?.innerText || "").replace(/\\u00a0/g, " ");
      const paragraphs = raw.split(/\\n{2,}/).map(x => x.trim()).filter(x => x.length > 35).slice(0, 500);
      return { title, url: location.href, paragraphs };
    })()`);
    renderReaderArticle(data);
  } catch (error) {
    readerStatus.textContent = "استخراج متن ناموفق بود: " + error.message;
  }
});
document.getElementById("close-reader").addEventListener("click", () => { readerPanel.hidden = true; });
document.getElementById("reader-font-up").addEventListener("click", () => {
  readerFontSize = Math.min(30, readerFontSize + 2);
  readerContent.style.fontSize = readerFontSize + "px";
});
document.getElementById("reader-font-down").addEventListener("click", () => {
  readerFontSize = Math.max(14, readerFontSize - 2);
  readerContent.style.fontSize = readerFontSize + "px";
});
document.getElementById("translate-button").addEventListener("click", () => {
  const tab = currentTab();
  if (!tab || !/^https?:/i.test(tab.url || "")) {
    securityStatus.textContent = "ابتدا یک صفحهٔ وب باز کن.";
    return;
  }
  const translated = "https://translate.google.com/translate?sl=auto&tl=fa&u=" + encodeURIComponent(tab.url);
  createTab(activeProfileId, selectedGroupId);
  navigate(translated);
});
document.getElementById("pip-button").addEventListener("click", async () => {
  const tab = currentTab();
  if (!tab || !tab.webview) return;
  try {
    const result = await tab.webview.executeJavaScript(`(async () => {
      const videos = [...document.querySelectorAll("video")];
      const video = videos.filter(v => v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0)
        .sort((a,b) => (b.videoWidth*b.videoHeight) - (a.videoWidth*a.videoHeight))[0];
      if (!video) return { ok:false, reason:"این صفحه ویدیوی آماده‌ای برای تصویر در تصویر ندارد." };
      if (!document.pictureInPictureEnabled || !video.requestPictureInPicture)
        return { ok:false, reason:"این صفحه یا مرورگر از تصویر در تصویر پشتیبانی نمی‌کند." };
      await video.requestPictureInPicture();
      return { ok:true };
    })()`, true);
    securityStatus.textContent = result.ok ? "حالت تصویر در تصویر فعال شد." : result.reason;
  } catch (error) {
    securityStatus.textContent = "فعال‌سازی تصویر در تصویر ناموفق بود: " + error.message;
  }
});

const downloadsPanel = document.getElementById("downloads-panel");
const downloadsList = document.getElementById("downloads-list");
const downloadsStatus = document.getElementById("downloads-status");
const downloadRecords = new Map();

function renderDownloadRecord(data) {
  const current = downloadRecords.get(data.id);
  if (current && Date.parse(current.updatedAt || 0) > Date.parse(data.updatedAt || 0)) return;
  downloadRecords.set(data.id, data);
  const existing = document.getElementById("download-" + data.id);
  const item = existing || document.createElement("li");
  item.id = "download-" + data.id;
  item.replaceChildren();
  const details = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = data.filename || "فایل";
  const state = document.createElement("small");
  const labels = {
    "awaiting-destination": "در انتظار انتخاب محل ذخیره",
    progress: "در حال دریافت",
    completed: "تکمیل شد",
    interrupted: "دریافت متوقف شد",
    cancelled: "لغو شد"
  };
  state.textContent = labels[data.state] || "وضعیت نامشخص";
  details.append(name, state);
  const controls = document.createElement("div");
  if (data.state === "progress" || data.state === "awaiting-destination") {
    const progress = document.createElement("progress");
    progress.max = 100;
    progress.value = data.totalBytes > 0 ? Math.min(100, data.receivedBytes / data.totalBytes * 100) : 0;
    progress.style.width = "110px";
    controls.append(progress);
  } else {
    const amount = document.createElement("small");
    amount.textContent = data.state === "completed" ? "✓" : "•";
    controls.append(amount);
  }
  item.append(details, controls);
  if (!existing) downloadsList.prepend(item);
  while (downloadsList.children.length > 30) downloadsList.lastElementChild.remove();
  downloadsStatus.textContent = downloadRecords.size + " دریافت در این نشست ثبت شده است.";
}
window.ahmBrowser.downloads.onUpdate(renderDownloadRecord);
window.ahmBrowser.downloads.list().then(records => {
  for (const record of [...records].reverse()) renderDownloadRecord(record);
}).catch(() => {
  downloadsStatus.textContent = "خواندن تاریخچهٔ دریافت‌ها ناموفق بود.";
});
document.getElementById("clear-downloads").addEventListener("click", async () => {
  try {
    await window.ahmBrowser.downloads.clear();
    downloadRecords.clear();
    downloadsList.replaceChildren();
    downloadsStatus.textContent = "تاریخچهٔ دریافت‌ها پاک شد.";
  } catch (error) {
    downloadsStatus.textContent = "پاک‌کردن تاریخچه ناموفق بود: " + error.message;
  }
});
document.getElementById("downloads-button").addEventListener("click", () => {
  panel.hidden = true;
  dataPanel.hidden = true;
  vaultPanel.hidden = true;
  shieldPanel.hidden = true;
  readerPanel.hidden = true;
  downloadsPanel.hidden = !downloadsPanel.hidden;
});
document.getElementById("close-downloads").addEventListener("click", () => { downloadsPanel.hidden = true; });


const accountPanel = document.getElementById("account-panel");
const accountSignedOut = document.getElementById("account-signed-out");
const accountSignedIn = document.getElementById("account-signed-in");
const accountStatus = document.getElementById("account-status");
const accountIdentity = document.getElementById("account-identity");

function setAccountStatus(message, isError = false) {
  accountStatus.textContent = message;
  accountStatus.dataset.state = isError ? "error" : "ok";
}

function renderAccountState(state) {
  const authenticated = !!state?.authenticated && !!state.account;
  accountSignedOut.hidden = authenticated;
  accountSignedIn.hidden = !authenticated;
  if (authenticated) {
    const account = state.account;
    const methods = Array.isArray(account.authMethods) ? account.authMethods.join("، ") : "";
    accountIdentity.textContent = "واردشده با نام کاربری: " + (account.login || account.username || "حساب AHM") +
      (methods ? " · روش‌های ورود: " + methods : "");
    document.getElementById("account-delete-confirm").placeholder = account.login || "";
  } else {
    accountIdentity.textContent = "";
    document.getElementById("account-delete-confirm").value = "";
  }
}

async function refreshAccountState() {
  try {
    const state = await window.ahmBrowser.account.me();
    renderAccountState(state);
    return state;
  } catch (error) {
    renderAccountState({ authenticated: false });
    setAccountStatus("دریافت وضعیت حساب ناموفق بود: " + error.message, true);
    return null;
  }
}

function openAccountPanel() {
  panel.hidden = true;
  dataPanel.hidden = true;
  vaultPanel.hidden = true;
  shieldPanel.hidden = true;
  readerPanel.hidden = true;
  downloadsPanel.hidden = true;
  accountPanel.hidden = !accountPanel.hidden;
  if (!accountPanel.hidden) void refreshAccountState();
}

document.getElementById("account-button").addEventListener("click", openAccountPanel);
document.getElementById("close-account").addEventListener("click", () => { accountPanel.hidden = true; });

document.getElementById("account-login").addEventListener("click", async () => {
  const username = document.getElementById("account-username").value.trim();
  const password = document.getElementById("account-password").value;
  setAccountStatus("در حال ورود...");
  try {
    const state = await window.ahmBrowser.account.login({ username, password });
    renderAccountState(state);
    document.getElementById("account-password").value = "";
    setAccountStatus("ورود به حساب با موفقیت انجام شد.");
  } catch (error) {
    setAccountStatus(error.message, true);
  }
});

document.getElementById("account-register").addEventListener("click", async () => {
  const username = document.getElementById("account-username").value.trim();
  const password = document.getElementById("account-password").value;
  setAccountStatus("در حال ساخت حساب...");
  try {
    const state = await window.ahmBrowser.account.register({ username, password });
    renderAccountState(state);
    document.getElementById("account-password").value = "";
    setAccountStatus("حساب AHM ساخته شد.");
  } catch (error) {
    setAccountStatus(error.message, true);
  }
});

document.getElementById("account-github-login").addEventListener("click", async () => {
  setAccountStatus("پنجرهٔ امن GitHub در حال بازشدن است...");
  try {
    const state = await window.ahmBrowser.account.github("login");
    renderAccountState(state);
    setAccountStatus("ورود با GitHub موفق بود.");
  } catch (error) {
    setAccountStatus(error.message, true);
  }
});

document.getElementById("account-github-link").addEventListener("click", async () => {
  setAccountStatus("برای پیوند حساب، پنجرهٔ امن GitHub باز می‌شود...");
  try {
    const state = await window.ahmBrowser.account.github("link");
    renderAccountState(state);
    setAccountStatus("حساب GitHub به حساب AHM پیوند خورد.");
  } catch (error) {
    setAccountStatus(error.message, true);
  }
});

document.getElementById("account-password-change").addEventListener("submit", async event => {
  event.preventDefault();
  const currentPassword = document.getElementById("account-current-password").value;
  const newPassword = document.getElementById("account-new-password").value;
  setAccountStatus("در حال تغییر گذرواژه...");
  try {
    await window.ahmBrowser.account.changePassword({ currentPassword, newPassword });
    document.getElementById("account-current-password").value = "";
    document.getElementById("account-new-password").value = "";
    setAccountStatus("گذرواژه تغییر کرد و نشست‌های قبلی باطل شدند.");
    await refreshAccountState();
  } catch (error) {
    setAccountStatus(error.message, true);
  }
});

document.getElementById("account-logout").addEventListener("click", async () => {
  setAccountStatus("در حال خروج...");
  try {
    await window.ahmBrowser.account.logout();
    renderAccountState({ authenticated: false });
    setAccountStatus("از حساب خارج شدی.");
  } catch (error) {
    setAccountStatus(error.message, true);
  }
});

document.getElementById("account-logout-all").addEventListener("click", async () => {
  setAccountStatus("در حال ابطال همهٔ نشست‌ها...");
  try {
    await window.ahmBrowser.account.logoutAll();
    renderAccountState({ authenticated: false });
    setAccountStatus("همهٔ نشست‌های حساب باطل شدند.");
  } catch (error) {
    setAccountStatus(error.message, true);
  }
});

document.getElementById("account-delete").addEventListener("click", async () => {
  const username = document.getElementById("account-delete-confirm").value.trim();
  if (!username || !window.confirm("حساب AHM و تمام داده‌های همگام‌سازی ابری حذف شوند؟ این کار برگشت‌پذیر نیست.")) return;
  setAccountStatus("در حال حذف حساب و داده‌های ابری...");
  try {
    await window.ahmBrowser.account.delete(username);
    renderAccountState({ authenticated: false });
    setAccountStatus("حساب و داده‌های ابری حذف شدند.");
  } catch (error) {
    setAccountStatus(error.message, true);
  }
});

void refreshAccountState();
