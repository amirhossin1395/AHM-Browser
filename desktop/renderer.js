// © 2026 AHM Browser
let view = document.getElementById("view");
const tabstrip = document.getElementById("tabstrip");
const tabs = [];
let activeTabId = 0;
let nextTabId = 1;
const MAX_TABS = 32;
const PROFILE_KEY = "ahm-browser-profiles-v1";
const ACTIVE_PROFILE_KEY = "ahm-browser-active-profile-v1";
const PRIVATE_PARTITION = "ahm-private-session";
let profiles = loadProfiles();
let activeProfileId = localStorage.getItem(ACTIVE_PROFILE_KEY) || "default";
const TAB_SESSION_KEY = "ahm-browser-tab-session-v1";
let sessionSaveTimer = null;
let restoringSession = false;
const home = document.getElementById("home");
const address = document.getElementById("address");
const panel = document.getElementById("extensions-panel");
const list = document.getElementById("extensions-list");
const status = document.getElementById("extensions-status");
const securityStatus = document.getElementById("security-status");
const searchSelect = document.getElementById("search-engine");
const languageSelect = document.getElementById("language-select");

const dictionaries = {
  fa: {dir:"rtl",title:"مرورگر AHM",back:"بازگشت",forward:"جلو",reload:"بارگذاری مجدد",address:"جست‌وجو یا نشانی وب را وارد کن",go:"برو",extensions:"افزونه‌ها",newTab:"زبانه جدید",homeTitle:"فراتر از وب‌گردی.",homeDesc:"فضایی ساده و امن‌تر برای کشف وب.",search:"جست‌وجو",homePlaceholder:"در وب جست‌وجو کن یا نشانی سایت را وارد کن",extensionTitle:"مدیریت افزونه‌ها",extensionDesc:"نصب دستی پوشه استخراج‌شده افزونه‌های Manifest V3؛ بدون فروشگاه.",extensionLimit:"در نسخه فعلی، فایل CRX مستقیماً پشتیبانی نمی‌شود و همه APIهای کروم تضمین‌شده نیستند. ZIP را استخراج و پوشه دارای manifest.json را انتخاب کن.",choose:"انتخاب پوشه افزونه",close:"بستن",empty:"هنوز افزونه‌ای نصب نشده است.",remove:"حذف",noPerm:"بدون مجوز اضافی",hosts:"دسترسی سایت",permissions:"مجوزها",version:"نسخه",warning:"هشدار امنیتی",installed:"افزونه نصب شد.",removed:"افزونه حذف شد.",cancelled:"نصب لغو شد.",checking:"در حال بررسی پوشه افزونه...",https:"HTTPS — بررسی گواهی توسط Chromium",http:"اتصال HTTP ناامن",certError:"خطای گواهی SSL؛ اتصال مسدود شد",insecure:"سایت HTTPS ندارد",lang:"زبان",addEngine:"افزودن موتور",enginePrompt:"نام موتور جست‌وجو:",urlPrompt:"نشانی جست‌وجو با %s یا {searchTerms}؛ مانند https://example.com/search?q=%s",engineError:"نشانی موتور باید HTTPS و دارای %s یا {searchTerms} باشد.",engineAdded:"موتور جست‌وجو اضافه شد.",engineExists:"این موتور قبلاً وجود دارد.",secureNote:"نسخه توسعه‌ای؛ امنیت مطلق تضمین نمی‌شود.",saveBookmark:"ذخیره نشانک",installPwa:"نصب وب‌اپ",bookmarks:"نشانک‌ها",history:"تاریخچه",clearHistory:"پاک‌کردن تاریخچه",noBookmarks:"هنوز نشانکی ذخیره نشده است.",noHistory:"تاریخچه خالی است.",repository:"مخزن رسمی AHM",developer:"توسعه‌دهنده",developerTitle:"مرکز توسعه‌دهنده AHM",programmer:"برنامه‌نویس: امیرحسین حاجی مرادخانی",openDevTools:"بازکردن ابزارهای توسعه‌دهنده",developerWarning:"ابزارهای توسعه‌دهنده برای عیب‌یابی هستند؛ تغییر تنظیمات شبکه یا گواهی‌ها می‌تواند امنیت را کاهش دهد.",devApp:"نسخه برنامه",devElectron:"نسخه Electron",devChromium:"نسخه Chromium",devNode:"نسخه Node",devPlatform:"سیستم‌عامل",devArch:"معماری",devProtocol:"AHM Protocol: پیش‌نویس آزمایشی؛ هنوز پروتکل اینترنتی عمومی نیست.",proxy:"پروکسی",proxyTitle:"مدیریت پروکسی اختصاصی",proxyMode:"حالت اتصال",proxySystem:"استفاده از پروکسی سیستم",proxyDirect:"اتصال مستقیم",proxyCustom:"پروکسی اختصاصی",proxyType:"نوع پروکسی",proxyHost:"میزبان یا IP",proxyPort:"پورت",proxyBypass:"استثناها (با ویرگول جدا کن)",proxyUser:"نام کاربری (اختیاری)",proxyPassword:"گذرواژه (اختیاری)",proxyAuthNote:"گذرواژه در صورت پشتیبانی با ابزار امن سیستم‌عامل رمزگذاری می‌شود؛ در اندروید احراز هویت پروکسی فعلاً پشتیبانی نمی‌شود.",proxySave:"ذخیره و اعمال",proxyTest:"آزمون اتصال",proxySaved:"تنظیم پروکسی ذخیره و اعمال شد.",proxyTestOk:"اتصال از مسیر پروکسی برقرار شد.",proxyTestFail:"آزمون اتصال ناموفق بود.",proxyLoading:"در حال بررسی تنظیمات پروکسی…"},
  en: {dir:"ltr",title:"AHM Browser",back:"Back",forward:"Forward",reload:"Reload",address:"Search or enter address",go:"Go",extensions:"Extensions",newTab:"New tab",homeTitle:"Browse beyond.",homeDesc:"A cleaner, safer place to explore the web.",search:"Search",homePlaceholder:"Search the web or enter a website",extensionTitle:"Extension manager",extensionDesc:"Manually install extracted Manifest V3 extension folders; no store.",extensionLimit:"Direct CRX installation is not supported yet, and Chrome API compatibility is partial. Extract the ZIP and choose the folder containing manifest.json.",choose:"Choose extension folder",close:"Close",empty:"No extensions installed yet.",remove:"Remove",noPerm:"No extra permissions",hosts:"Site access",permissions:"Permissions",version:"Version",warning:"Security warning",installed:"Extension installed.",removed:"Extension removed.",cancelled:"Installation cancelled.",checking:"Inspecting extension folder...",https:"HTTPS — certificate checked by Chromium",http:"Insecure HTTP connection",certError:"SSL certificate error; connection blocked",insecure:"Site does not use HTTPS",lang:"Language",addEngine:"Add engine",enginePrompt:"Search engine name:",urlPrompt:"Search URL with %s or {searchTerms}; e.g. https://example.com/search?q=%s",engineError:"Engine URL must use HTTPS and include %s or {searchTerms}.",engineAdded:"Search engine added.",engineExists:"This engine already exists.",secureNote:"Development build; absolute security is not guaranteed.",saveBookmark:"Save bookmark",installPwa:"Install web app",bookmarks:"Bookmarks",history:"History",clearHistory:"Clear history",noBookmarks:"No bookmarks saved yet.",noHistory:"History is empty.",repository:"Official AHM repository",developer:"Developer",developerTitle:"AHM Developer Center",programmer:"Programmer: Amirhossein Haji Moradkhani",openDevTools:"Open Developer Tools",developerWarning:"Developer tools are for debugging; changing network or certificate settings can reduce security.",devApp:"App version",devElectron:"Electron version",devChromium:"Chromium version",devNode:"Node version",devPlatform:"Platform",devArch:"Architecture",devProtocol:"AHM Protocol: experimental draft; not yet a public Internet protocol.",proxy:"Proxy",proxyTitle:"Custom proxy manager",proxyMode:"Connection mode",proxySystem:"Use system proxy",proxyDirect:"Direct connection",proxyCustom:"Custom proxy",proxyType:"Proxy type",proxyHost:"Host or IP",proxyPort:"Port",proxyBypass:"Bypass rules (comma-separated)",proxyUser:"Username (optional)",proxyPassword:"Password (optional)",proxyAuthNote:"Credentials are encrypted with OS secure storage when available; proxy authentication is not yet supported on Android.",proxySave:"Save and apply",proxyTest:"Test connection",proxySaved:"Proxy settings saved and applied.",proxyTestOk:"Connection through the proxy succeeded.",proxyTestFail:"Proxy connection test failed.",proxyLoading:"Loading proxy settings…"},
  ar: {dir:"rtl",title:"متصفح AHM",back:"رجوع",forward:"التالي",reload:"إعادة تحميل",address:"ابحث أو أدخل عنواناً",go:"اذهب",extensions:"الإضافات",newTab:"علامة تبويب جديدة",homeTitle:"تصفح آفاقاً جديدة.",homeDesc:"مساحة أنظف وأكثر أماناً لاستكشاف الويب.",search:"بحث",homePlaceholder:"ابحث في الويب أو أدخل موقعاً",extensionTitle:"إدارة الإضافات",extensionDesc:"تثبيت يدوي لمجلدات إضافات Manifest V3 المستخرجة، دون متجر.",extensionLimit:"تثبيت CRX المباشر غير مدعوم حالياً، ودعم واجهات Chrome جزئي. فك ZIP واختر المجلد الذي يحتوي manifest.json.",choose:"اختيار مجلد الإضافة",close:"إغلاق",empty:"لا توجد إضافات مثبتة.",remove:"إزالة",noPerm:"لا توجد أذونات إضافية",hosts:"الوصول إلى المواقع",permissions:"الأذونات",version:"الإصدار",warning:"تحذير أمني",installed:"تم تثبيت الإضافة.",removed:"تمت إزالة الإضافة.",cancelled:"تم إلغاء التثبيت.",checking:"جارٍ فحص مجلد الإضافة...",https:"HTTPS — يتحقق Chromium من الشهادة",http:"اتصال HTTP غير آمن",certError:"خطأ في شهادة SSL؛ تم حظر الاتصال",insecure:"الموقع لا يستخدم HTTPS",lang:"اللغة",addEngine:"إضافة محرك",enginePrompt:"اسم محرك البحث:",urlPrompt:"رابط البحث مع %s أو {searchTerms}",engineError:"يجب أن يكون الرابط HTTPS وأن يحتوي %s أو {searchTerms}.",engineAdded:"تمت إضافة محرك البحث.",engineExists:"هذا المحرك موجود بالفعل.",secureNote:"نسخة تطويرية؛ لا يوجد ضمان للأمان المطلق.",saveBookmark:"حفظ الإشارة المرجعية",installPwa:"تثبيت تطبيق الويب",bookmarks:"الإشارات المرجعية",history:"السجل",clearHistory:"مسح السجل",noBookmarks:"لا توجد إشارات مرجعية بعد.",noHistory:"السجل فارغ.",repository:"مستودع AHM الرسمي",developer:"المطور",developerTitle:"مركز مطوري AHM",programmer:"المبرمج: أميرحسین حاجی مرادخانی",openDevTools:"فتح أدوات المطور",developerWarning:"أدوات المطور للتصحيح؛ قد يؤدي تغيير إعدادات الشبكة أو الشهادات إلى تقليل الأمان.",devApp:"إصدار التطبيق",devElectron:"إصدار Electron",devChromium:"إصدار Chromium",devNode:"إصدار Node",devPlatform:"النظام",devArch:"المعمارية",devProtocol:"بروتوكول AHM: مسودة تجريبية وليس بروتوكول إنترنت عاماً بعد.",proxy:"الوكيل",proxyTitle:"إدارة الوكيل المخصص",proxyMode:"وضع الاتصال",proxySystem:"استخدام وكيل النظام",proxyDirect:"اتصال مباشر",proxyCustom:"وكيل مخصص",proxyType:"نوع الوكيل",proxyHost:"المضيف أو IP",proxyPort:"المنفذ",proxyBypass:"قواعد الاستثناء مفصولة بفواصل",proxyUser:"اسم المستخدم (اختياري)",proxyPassword:"كلمة المرور (اختياري)",proxyAuthNote:"تُشفّر بيانات الدخول بتخزين النظام الآمن عند توفره؛ مصادقة الوكيل غير مدعومة حالياً على Android.",proxySave:"حفظ وتطبيق",proxyTest:"اختبار الاتصال",proxySaved:"تم حفظ إعدادات الوكيل وتطبيقها.",proxyTestOk:"نجح الاتصال عبر الوكيل.",proxyTestFail:"فشل اختبار اتصال الوكيل.",proxyLoading:"جارٍ تحميل إعدادات الوكيل…"},
  zh: {dir:"ltr",title:"AHM 浏览器",back:"后退",forward:"前进",reload:"刷新",address:"搜索或输入网址",go:"前往",extensions:"扩展程序",newTab:"新标签页",homeTitle:"探索更广阔的网络。",homeDesc:"更简洁、更安全的网络探索空间。",search:"搜索",homePlaceholder:"搜索网页或输入网址",extensionTitle:"扩展程序管理",extensionDesc:"手动安装已解压的 Manifest V3 扩展文件夹，无应用商店。",extensionLimit:"暂不支持直接安装 CRX，Chrome API 仅部分兼容。请解压 ZIP 并选择含 manifest.json 的文件夹。",choose:"选择扩展文件夹",close:"关闭",empty:"尚未安装扩展程序。",remove:"移除",noPerm:"无额外权限",hosts:"网站访问权限",permissions:"权限",version:"版本",warning:"安全警告",installed:"扩展程序已安装。",removed:"扩展程序已移除。",cancelled:"安装已取消。",checking:"正在检查扩展文件夹…",https:"HTTPS — Chromium 正在验证证书",http:"不安全的 HTTP 连接",certError:"SSL 证书错误；连接已阻止",insecure:"网站未使用 HTTPS",lang:"语言",addEngine:"添加搜索引擎",enginePrompt:"搜索引擎名称：",urlPrompt:"搜索网址需包含 %s 或 {searchTerms}",engineError:"搜索引擎网址必须使用 HTTPS 并包含搜索占位符。",engineAdded:"搜索引擎已添加。",engineExists:"该搜索引擎已存在。",secureNote:"开发版本；不保证绝对安全。",saveBookmark:"保存书签",installPwa:"安装网页应用",bookmarks:"书签",history:"历史记录",clearHistory:"清除历史记录",noBookmarks:"尚无书签。",noHistory:"历史记录为空。",repository:"AHM 官方代码仓库",developer:"开发者",developerTitle:"AHM 开发者中心",programmer:"程序员：Amirhossein Haji Moradkhani",openDevTools:"打开开发者工具",developerWarning:"开发者工具用于调试；更改网络或证书设置可能降低安全性。",devApp:"应用版本",devElectron:"Electron 版本",devChromium:"Chromium 版本",devNode:"Node 版本",devPlatform:"平台",devArch:"架构",devProtocol:"AHM 协议：实验草案，尚不是公共互联网协议。",proxy:"代理",proxyTitle:"自定义代理管理",proxyMode:"连接模式",proxySystem:"使用系统代理",proxyDirect:"直接连接",proxyCustom:"自定义代理",proxyType:"代理类型",proxyHost:"主机或 IP",proxyPort:"端口",proxyBypass:"绕过规则（逗号分隔）",proxyUser:"用户名（可选）",proxyPassword:"密码（可选）",proxyAuthNote:"可用时使用系统安全存储加密凭据；Android 暂不支持代理身份验证。",proxySave:"保存并应用",proxyTest:"测试连接",proxySaved:"代理设置已保存并应用。",proxyTestOk:"代理连接成功。",proxyTestFail:"代理连接测试失败。",proxyLoading:"正在加载代理设置…"},
  fr: {dir:"ltr",title:"Navigateur AHM",back:"Précédent",forward:"Suivant",reload:"Actualiser",address:"Rechercher ou saisir une adresse",go:"Aller",extensions:"Extensions",newTab:"Nouvel onglet",homeTitle:"Explorez plus loin.",homeDesc:"Un espace plus simple et plus sûr pour explorer le Web.",search:"Rechercher",homePlaceholder:"Rechercher sur le Web ou saisir un site",extensionTitle:"Gestionnaire d’extensions",extensionDesc:"Installation manuelle de dossiers Manifest V3 extraits, sans boutique.",extensionLimit:"L’installation directe CRX n’est pas encore prise en charge et les API Chrome sont partiellement compatibles. Extrayez le ZIP et choisissez le dossier contenant manifest.json.",choose:"Choisir le dossier",close:"Fermer",empty:"Aucune extension installée.",remove:"Supprimer",noPerm:"Aucune autorisation supplémentaire",hosts:"Accès aux sites",permissions:"Autorisations",version:"Version",warning:"Avertissement de sécurité",installed:"Extension installée.",removed:"Extension supprimée.",cancelled:"Installation annulée.",checking:"Vérification du dossier…",https:"HTTPS — certificat vérifié par Chromium",http:"Connexion HTTP non sécurisée",certError:"Erreur de certificat SSL ; connexion bloquée",insecure:"Le site n’utilise pas HTTPS",lang:"Langue",addEngine:"Ajouter un moteur",enginePrompt:"Nom du moteur :",urlPrompt:"URL de recherche avec %s ou {searchTerms}",engineError:"L’URL doit utiliser HTTPS et contenir %s ou {searchTerms}.",engineAdded:"Moteur ajouté.",engineExists:"Ce moteur existe déjà.",secureNote:"Version de développement ; sécurité absolue non garantie.",saveBookmark:"Enregistrer le favori",installPwa:"Installer l’application web",bookmarks:"Favoris",history:"Historique",clearHistory:"Effacer l’historique",noBookmarks:"Aucun favori enregistré.",noHistory:"L’historique est vide.",repository:"Dépôt officiel AHM",developer:"Développeur",developerTitle:"Centre développeur AHM",programmer:"Développeur : Amirhossein Haji Moradkhani",openDevTools:"Ouvrir les outils de développement",developerWarning:"Les outils servent au débogage ; modifier le réseau ou les certificats peut réduire la sécurité.",devApp:"Version de l’application",devElectron:"Version Electron",devChromium:"Version Chromium",devNode:"Version Node",devPlatform:"Plateforme",devArch:"Architecture",devProtocol:"Protocole AHM : brouillon expérimental, pas encore un protocole Internet public.",proxy:"Proxy",proxyTitle:"Gestion du proxy personnalisé",proxyMode:"Mode de connexion",proxySystem:"Utiliser le proxy système",proxyDirect:"Connexion directe",proxyCustom:"Proxy personnalisé",proxyType:"Type de proxy",proxyHost:"Hôte ou IP",proxyPort:"Port",proxyBypass:"Exceptions (séparées par des virgules)",proxyUser:"Nom d’utilisateur (facultatif)",proxyPassword:"Mot de passe (facultatif)",proxyAuthNote:"Les identifiants sont chiffrés avec le stockage sécurisé du système si disponible ; l’authentification proxy n’est pas encore prise en charge sur Android.",proxySave:"Enregistrer et appliquer",proxyTest:"Tester la connexion",proxySaved:"Paramètres du proxy enregistrés et appliqués.",proxyTestOk:"Connexion via le proxy réussie.",proxyTestFail:"Échec du test du proxy.",proxyLoading:"Chargement des paramètres du proxy…"},
  ru: {dir:"ltr",title:"Браузер AHM",back:"Назад",forward:"Вперёд",reload:"Обновить",address:"Поиск или ввод адреса",go:"Перейти",extensions:"Расширения",newTab:"Новая вкладка",homeTitle:"Открывайте больше.",homeDesc:"Более простое и безопасное пространство для веба.",search:"Поиск",homePlaceholder:"Искать в интернете или ввести адрес",extensionTitle:"Менеджер расширений",extensionDesc:"Ручная установка распакованных расширений Manifest V3 без магазина.",extensionLimit:"Прямая установка CRX пока не поддерживается, совместимость с API Chrome частичная. Распакуйте ZIP и выберите папку с manifest.json.",choose:"Выбрать папку расширения",close:"Закрыть",empty:"Расширения ещё не установлены.",remove:"Удалить",noPerm:"Нет дополнительных разрешений",hosts:"Доступ к сайтам",permissions:"Разрешения",version:"Версия",warning:"Предупреждение безопасности",installed:"Расширение установлено.",removed:"Расширение удалено.",cancelled:"Установка отменена.",checking:"Проверка папки расширения…",https:"HTTPS — Chromium проверяет сертификат",http:"Небезопасное HTTP-соединение",certError:"Ошибка SSL-сертификата; соединение заблокировано",insecure:"Сайт не использует HTTPS",lang:"Язык",addEngine:"Добавить поиск",enginePrompt:"Название поисковика:",urlPrompt:"URL поиска с %s или {searchTerms}",engineError:"URL должен использовать HTTPS и содержать %s или {searchTerms}.",engineAdded:"Поисковик добавлен.",engineExists:"Этот поисковик уже существует.",secureNote:"Тестовая версия; абсолютная безопасность не гарантируется.",saveBookmark:"Сохранить закладку",installPwa:"Установить веб-приложение",bookmarks:"Закладки",history:"История",clearHistory:"Очистить историю",noBookmarks:"Закладок пока нет.",noHistory:"История пуста.",repository:"Официальный репозиторий AHM",developer:"Разработчик",developerTitle:"Центр разработчика AHM",programmer:"Программист: Amirhossein Haji Moradkhani",openDevTools:"Открыть инструменты разработчика",developerWarning:"Инструменты предназначены для отладки; изменение сети или сертификатов может снизить безопасность.",devApp:"Версия приложения",devElectron:"Версия Electron",devChromium:"Версия Chromium",devNode:"Версия Node",devPlatform:"Платформа",devArch:"Архитектура",devProtocol:"Протокол AHM: экспериментальный черновик, пока не публичный интернет-протокол.",proxy:"Прокси",proxyTitle:"Настройка прокси",proxyMode:"Режим подключения",proxySystem:"Системный прокси",proxyDirect:"Прямое подключение",proxyCustom:"Свой прокси",proxyType:"Тип прокси",proxyHost:"Хост или IP",proxyPort:"Порт",proxyBypass:"Исключения (через запятую)",proxyUser:"Имя пользователя (необязательно)",proxyPassword:"Пароль (необязательно)",proxyAuthNote:"Учетные данные шифруются средствами ОС, если они доступны; авторизация прокси пока не поддерживается на Android.",proxySave:"Сохранить и применить",proxyTest:"Проверить соединение",proxySaved:"Настройки прокси сохранены и применены.",proxyTestOk:"Подключение через прокси успешно.",proxyTestFail:"Проверка прокси не удалась.",proxyLoading:"Загрузка настроек прокси…"}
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
const toolTranslations={fa:{"tools":"ابزارها","toolsTitle":"آزمایشگاه ابزارهای AHM","qrTitle":"استودیو QR Code","qrInput":"متن یا لینک برای ساخت QR","qrGenerate":"ساخت QR","qrDownload":"ذخیره PNG","qrEmpty":"اول متن یا لینک را وارد کن.","qrReady":"کد QR آماده شد.","qrFailed":"ساخت QR ناموفق بود.","pingTitle":"آزمایشگاه AHM Ping","pingTarget":"دامنه یا نشانی وب","pingCount":"تعداد درخواست‌ها","pingRun":"شروع آزمون","pingNote":"این آزمون زمان پاسخ HTTP/HTTPS را اندازه می‌گیرد؛ ICMP ping نیست.","pingWorking":"در حال اندازه‌گیری…","pingAvg":"میانگین","pingMin":"کمترین","pingMax":"بیشترین","pingLoss":"درصد خطا","pingStatus":"کدهای پاسخ","pingError":"آزمون ناموفق بود:","pingSummary":"نتیجه آزمون","pingUnit":"میلی‌ثانیه",dnsTitle:"بررسی DNS",dnsTarget:"دامنه برای بررسی DNS",dnsRun:"بررسی DNS",dnsWorking:"در حال دریافت رکوردها…",dnsEmpty:"دامنه معتبر وارد کن.",dnsError:"خطای DNS:",qrFormat:"نوع QR",qrText:"متن یا لینک",qrWifi:"اتصال Wi-Fi",qrSsid:"نام شبکه Wi-Fi",qrWifiPassword:"رمز Wi-Fi",qrWifiSecurity:"امنیت شبکه",qrWifiReady:"QR اتصال Wi-Fi آماده شد."},
en:{"tools":"Tools","toolsTitle":"AHM Tools Lab","qrTitle":"QR Code Studio","qrInput":"Text or URL to encode","qrGenerate":"Generate QR","qrDownload":"Save PNG","qrEmpty":"Enter text or a URL first.","qrReady":"QR code generated.","qrFailed":"Could not generate QR code.","pingTitle":"AHM Ping Lab","pingTarget":"Domain or web address","pingCount":"Number of requests","pingRun":"Run test","pingNote":"Measures HTTP/HTTPS response time; this is not ICMP ping.","pingWorking":"Measuring…","pingAvg":"Average","pingMin":"Minimum","pingMax":"Maximum","pingLoss":"Failure rate","pingStatus":"HTTP statuses","pingError":"Test failed:","pingSummary":"Test results","pingUnit":"ms",dnsTitle:"DNS Lookup",dnsTarget:"Domain to resolve",dnsRun:"Resolve DNS",dnsWorking:"Resolving records…",dnsEmpty:"Enter a valid domain.",dnsError:"DNS error:",qrFormat:"QR type",qrText:"Text or URL",qrWifi:"Wi-Fi access",qrSsid:"Wi-Fi network name",qrWifiPassword:"Wi-Fi password",qrWifiSecurity:"Network security",qrWifiReady:"Wi-Fi QR code generated."},
ar:{"tools":"الأدوات","toolsTitle":"مختبر أدوات AHM","qrTitle":"استوديو QR","qrInput":"النص أو الرابط","qrGenerate":"إنشاء QR","qrDownload":"حفظ PNG","qrEmpty":"أدخل نصاً أو رابطاً أولاً.","qrReady":"تم إنشاء QR.","qrFailed":"تعذر إنشاء QR.","pingTitle":"مختبر AHM Ping","pingTarget":"النطاق أو عنوان الويب","pingCount":"عدد الطلبات","pingRun":"بدء الاختبار","pingNote":"يقيس زمن استجابة HTTP/HTTPS وليس ICMP.","pingWorking":"جارٍ القياس…","pingAvg":"المتوسط","pingMin":"الأدنى","pingMax":"الأعلى","pingLoss":"نسبة الفشل","pingStatus":"حالات HTTP","pingError":"فشل الاختبار:","pingSummary":"نتائج الاختبار","pingUnit":"مللي ثانية",dnsTitle:"فحص DNS",dnsTarget:"النطاق",dnsRun:"فحص DNS",dnsWorking:"جارٍ البحث…",dnsEmpty:"أدخل نطاقاً صالحاً.",dnsError:"خطأ DNS:",qrFormat:"نوع QR",qrText:"نص أو رابط",qrWifi:"اتصال Wi-Fi",qrSsid:"اسم شبكة Wi-Fi",qrWifiPassword:"كلمة مرور Wi-Fi",qrWifiSecurity:"أمان الشبكة",qrWifiReady:"تم إنشاء QR لشبكة Wi-Fi."},
zh:{"tools":"工具","toolsTitle":"AHM 工具实验室","qrTitle":"二维码工作室","qrInput":"要编码的文本或网址","qrGenerate":"生成二维码","qrDownload":"保存 PNG","qrEmpty":"请先输入文本或网址。","qrReady":"二维码已生成。","qrFailed":"二维码生成失败。","pingTitle":"AHM Ping 实验室","pingTarget":"域名或网址","pingCount":"请求次数","pingRun":"开始测试","pingNote":"测量 HTTP/HTTPS 响应时间；不是 ICMP Ping。","pingWorking":"正在测量…","pingAvg":"平均值","pingMin":"最小值","pingMax":"最大值","pingLoss":"失败率","pingStatus":"HTTP 状态","pingError":"测试失败：","pingSummary":"测试结果","pingUnit":"毫秒",dnsTitle:"DNS 查询",dnsTarget:"要查询的域名",dnsRun:"查询 DNS",dnsWorking:"正在查询…",dnsEmpty:"请输入有效域名。",dnsError:"DNS 错误：",qrFormat:"二维码类型",qrText:"文本或网址",qrWifi:"Wi-Fi 连接",qrSsid:"Wi-Fi 网络名称",qrWifiPassword:"Wi-Fi 密码",qrWifiSecurity:"网络安全",qrWifiReady:"Wi-Fi 二维码已生成。"},
fr:{"tools":"Outils","toolsTitle":"Laboratoire AHM","qrTitle":"Studio QR Code","qrInput":"Texte ou URL à encoder","qrGenerate":"Générer QR","qrDownload":"Enregistrer PNG","qrEmpty":"Saisissez d’abord un texte ou une URL.","qrReady":"Code QR généré.","qrFailed":"Échec de génération du QR.","pingTitle":"Laboratoire AHM Ping","pingTarget":"Domaine ou adresse Web","pingCount":"Nombre de requêtes","pingRun":"Lancer le test","pingNote":"Mesure le temps de réponse HTTP/HTTPS, pas le ping ICMP.","pingWorking":"Mesure en cours…","pingAvg":"Moyenne","pingMin":"Minimum","pingMax":"Maximum","pingLoss":"Taux d’échec","pingStatus":"Codes HTTP","pingError":"Échec du test :","pingSummary":"Résultats","pingUnit":"ms",dnsTitle:"Recherche DNS",dnsTarget:"Domaine à résoudre",dnsRun:"Rechercher DNS",dnsWorking:"Résolution…",dnsEmpty:"Saisissez un domaine valide.",dnsError:"Erreur DNS :",qrFormat:"Type de QR",qrText:"Texte ou URL",qrWifi:"Accès Wi-Fi",qrSsid:"Nom du réseau Wi-Fi",qrWifiPassword:"Mot de passe Wi-Fi",qrWifiSecurity:"Sécurité réseau",qrWifiReady:"QR Wi-Fi généré."},
ru:{"tools":"Инструменты","toolsTitle":"Лаборатория AHM","qrTitle":"QR Code Studio","qrInput":"Текст или URL для кодирования","qrGenerate":"Создать QR","qrDownload":"Сохранить PNG","qrEmpty":"Сначала введите текст или URL.","qrReady":"QR-код создан.","qrFailed":"Не удалось создать QR-код.","pingTitle":"Лаборатория AHM Ping","pingTarget":"Домен или веб-адрес","pingCount":"Количество запросов","pingRun":"Начать тест","pingNote":"Измеряет время ответа HTTP/HTTPS, это не ICMP ping.","pingWorking":"Измерение…","pingAvg":"Среднее","pingMin":"Минимум","pingMax":"Максимум","pingLoss":"Процент ошибок","pingStatus":"HTTP-коды","pingError":"Ошибка теста:","pingSummary":"Результаты","pingUnit":"мс",dnsTitle:"Поиск DNS",dnsTarget:"Домен для поиска",dnsRun:"Проверить DNS",dnsWorking:"Поиск записей…",dnsEmpty:"Введите корректный домен.",dnsError:"Ошибка DNS:",qrFormat:"Тип QR",qrText:"Текст или URL",qrWifi:"Доступ к Wi-Fi",qrSsid:"Имя сети Wi-Fi",qrWifiPassword:"Пароль Wi-Fi",qrWifiSecurity:"Защита сети",qrWifiReady:"QR-код Wi-Fi создан."}};
function t(key) { return dictionaries[language][key] || toolTranslations[language]?.[key] || dictionaries.en[key] || toolTranslations.en[key] || key; }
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
function recordHistory(url, title = "", privateMode = false) {
  if (privateMode || !(url.startsWith("https://") || url.startsWith("http://")) || url === lastHistoryURL) return;
  lastHistoryURL = url;
  window.ahmBrowser?.core?.request("history.add", { title, url }).catch(() => {});
}
function activeTab() { return tabs.find(tab => tab.id === activeTabId) || null; }
function loadProfiles() {
  try {
    const stored = JSON.parse(localStorage.getItem(PROFILE_KEY) || "[]");
    const valid = Array.isArray(stored) ? stored.filter(p => p && typeof p.id === "string" && /^[a-z0-9-]{1,48}$/.test(p.id) && typeof p.name === "string").slice(0, 20) : [];
    if (!valid.some(p => p.id === "default")) valid.unshift({ id: "default", name: "پیش‌فرض" });
    return valid;
  } catch { return [{ id: "default", name: "پیش‌فرض" }]; }
}
function saveProfiles() { localStorage.setItem(PROFILE_KEY, JSON.stringify(profiles)); }
function profilePartition(id) { return "persist:ahm-profile-" + id; }
function renderProfiles() {
  const select = document.getElementById("profile-select");
  if (!select) return;
  select.replaceChildren();
  for (const profile of profiles) { const option = document.createElement("option"); option.value = profile.id; option.textContent = profile.name; select.append(option); }
  select.value = profiles.some(p => p.id === activeProfileId) ? activeProfileId : "default";
  activeProfileId = select.value;
}
function addProfile() {
  if (profiles.length >= 20) { securityStatus.textContent = "حداکثر ۲۰ پروفایل قابل تعریف است."; return; }
  const name = window.prompt("نام پروفایل جدید:");
  if (!name || !name.trim()) return;
  const id = "p-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  profiles.push({ id, name: name.trim().slice(0, 32) });
  saveProfiles(); activeProfileId = id; localStorage.setItem(ACTIVE_PROFILE_KEY, id); renderProfiles(); createTab();
}
function createPrivateTab() { createTab("about:blank", { private: true }); }
function saveTabSession() {
  if (restoringSession) return;
  clearTimeout(sessionSaveTimer);
  sessionSaveTimer = setTimeout(() => {
    try {
      const savedTabs = tabs.map(tab => {
        let parsed;
        try { parsed = new URL(tab.url || "about:blank"); } catch { return null; }
        if (!["https:", "http:"].includes(parsed.protocol) || parsed.username || parsed.password) return null;
        if (tab.private) return null;
        return { url: parsed.href, group: String(tab.group || "عمومی").slice(0, 40), title: String(tab.title || "New Tab").slice(0, 120), profileId: tab.profileId || "default" };
      }).filter(Boolean).slice(0, MAX_TABS);
      const activeIndex = Math.max(0, savedTabs.findIndex(tab => tab.id === activeTabId));
      const safeTabs = savedTabs.map(({ id, ...tab }) => tab);
      localStorage.setItem(TAB_SESSION_KEY, JSON.stringify({ version: 1, activeIndex, tabs: safeTabs }));
    } catch (error) { console.warn("Could not save AHM tab session:", error); }
  }, 250);
}
function restoreTabSession() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(TAB_SESSION_KEY) || "null"); } catch { return false; }
  if (!saved || saved.version !== 1 || !Array.isArray(saved.tabs) || !saved.tabs.length) return false;
  restoringSession = true;
  try {
    for (const item of saved.tabs.slice(0, MAX_TABS)) {
      if (!item || typeof item.url !== "string") continue;
      let parsed;
      try { parsed = new URL(item.url); } catch { continue; }
      if (!["https:", "http:"].includes(parsed.protocol) || parsed.username || parsed.password) continue;
      const profileId = profiles.some(p => p.id === item.profileId) ? item.profileId : "default";
      const tab = createTab("about:blank", { profileId });
      if (!tab) break;
      tab.group = typeof item.group === "string" && item.group.trim() ? item.group.trim().slice(0, 40) : "عمومی";
      tab.title = typeof item.title === "string" ? item.title.slice(0, 120) : "New Tab";
      tab.url = parsed.href;
      tab.view.loadURL(parsed.href);
    }
    const index = Math.min(Math.max(0, Number(saved.activeIndex) || 0), tabs.length - 1);
    if (tabs[index]) activateTab(tabs[index].id);
  } finally { restoringSession = false; }
  saveTabSession();
  return tabs.length > 0;
}
function renderTabs() {
  tabstrip.replaceChildren();
  let previousGroup = null;
  const displayTabs = [...tabs].sort((a, b) => String(a.group || "عمومی").localeCompare(String(b.group || "عمومی")));
  for (const tab of displayTabs) {
    const group = tab.group || "عمومی";
    if (group !== previousGroup) {
      const heading = document.createElement("span"); heading.className = "tab-group-label"; heading.textContent = group;
      tabstrip.append(heading); previousGroup = group;
    }
    const item = document.createElement("div");
    item.className = "tab-item" + (tab.id === activeTabId ? " active" : "") + (tab.private ? " private-tab" : "");
    const select = document.createElement("button");
    select.type = "button"; select.className = "tab-select";
    select.textContent = (tab.private ? "🕶 " : "") + (tab.title || "New Tab").slice(0, 25);
    select.title = tab.url || "about:blank";
    select.setAttribute("role", "tab");
    select.setAttribute("aria-selected", String(tab.id === activeTabId));
    select.addEventListener("click", () => activateTab(tab.id));
    const close = document.createElement("button");
    close.type = "button"; close.className = "tab-close"; close.textContent = "×";
    close.setAttribute("aria-label", "Close tab");
    close.addEventListener("click", event => { event.stopPropagation(); closeTab(tab.id); });
    item.append(select, close); tabstrip.append(item);
  }
  tabstrip.setAttribute("aria-label", "Browser tabs");
  saveTabSession();
}
function activateTab(id) {
  const tab = tabs.find(item => item.id === id);
  if (!tab) return;
  activeTabId = id; view = tab.view;
  for (const item of tabs) item.view.style.display = item.id === id && item.url !== "about:blank" ? "block" : "none";
  const url = view.getURL() || "about:blank";
  const blank = url === "about:blank";
  home.hidden = !blank;
  address.value = blank ? "" : url;
  securityStatus.textContent = blank ? t("secureNote") : "";
  if (!blank) setSecurity(url);
  installPwaButton.hidden = true; detectedPwa = null;
  renderTabs();
  if (!blank && !tab.private) detectPwa(view);
}
function closeTab(id) {
  const index = tabs.findIndex(tab => tab.id === id);
  if (index < 0) return;
  const [tab] = tabs.splice(index, 1);
  const wasPrivate = !!tab.private;
  tab.view.remove();
  if (!tabs.length) {
    if (wasPrivate) window.ahmBrowser.private.clear().catch(error => console.warn("Private session cleanup failed:", error));
    createTab(); return;
  }
  if (activeTabId === id) activateTab(tabs[Math.max(0, index - 1)].id);
  else renderTabs();
  saveTabSession();
  if (wasPrivate && !tabs.some(item => item.private)) window.ahmBrowser.private.clear().catch(error => console.warn("Private session cleanup failed:", error));
}
function createTab(url = "about:blank", options = {}) {
  if (tabs.length >= MAX_TABS) { securityStatus.textContent = "حداکثر " + MAX_TABS + " زبانه هم‌زمان مجاز است."; return; }
  const isPrivate = options.private === true;
  const profileId = profiles.some(p => p.id === options.profileId) ? options.profileId : activeProfileId;
  const partition = isPrivate ? PRIVATE_PARTITION : profilePartition(profileId);
  const tabView = document.createElement("webview");
  tabView.setAttribute("partition", partition);
  tabView.setAttribute("src", "about:blank");
  tabView.className = "browser-tab-view";
  if (view.isConnected && tabs.length === 0) view.remove();
  document.querySelector("main").append(tabView);
  const tab = { id: nextTabId++, view: tabView, title: isPrivate ? "حالت خصوصی" : "New Tab", url: "about:blank", group: activeTab()?.group || "عمومی", private: isPrivate, profileId };
  tabs.push(tab);
  attachTabEvents(tab);
  activateTab(tab.id);
  if (url !== "about:blank") navigate(url);
  return tab;
}
function attachTabEvents(tab) {
  const target = tab.view;
  target.addEventListener("did-navigate", event => {
    tab.url = event.url;
    saveTabSession();
    if (tab.id === activeTabId) {
      address.value = event.url; setSecurity(event.url);
      installPwaButton.hidden = true; detectedPwa = null;
    }
    renderTabs();
  });
  target.addEventListener("did-finish-load", () => { if (tab.id === activeTabId && !tab.private) detectPwa(target); });
  target.addEventListener("did-navigate-in-page", event => {
    tab.url = event.url;
    if (tab.id === activeTabId) { address.value = event.url; setSecurity(event.url); }
    recordHistory(event.url, tab.title, tab.private); renderTabs();
  });
  target.addEventListener("page-title-updated", event => {
    tab.title = event.title || "New Tab";
    saveTabSession();
    if (tab.id === activeTabId) document.title = tab.title + " — AHM Browser";
    recordHistory(target.getURL(), tab.title, tab.private); renderTabs();
  });
  target.addEventListener("did-fail-load", event => {
    if (tab.id === activeTabId && event.errorCode === -200) securityStatus.textContent = t("certError");
  });
}
function navigate(value) {
  let target = resolveTarget(value);
  if (!target) return;
  if (/^http:\/\//i.test(target)) target = target.replace(/^http:/i, "https:");
  const current = activeTab();
  if (!current) return;
  current.url = target; current.title = "Loading…";
  address.value = target; home.hidden = true; view.style.display = "block";
  setSecurity(target); renderTabs(); view.loadURL(target);
}
document.getElementById("address-form").addEventListener("submit", event => { event.preventDefault(); navigate(address.value); });
document.getElementById("home-form").addEventListener("submit", event => { event.preventDefault(); navigate(document.getElementById("home-query").value); });
document.getElementById("back").addEventListener("click", () => { if (view.canGoBack()) view.goBack(); });
document.getElementById("forward").addEventListener("click", () => { if (view.canGoForward()) view.goForward(); });
document.getElementById("reload").addEventListener("click", () => { if (view.getURL() && view.getURL() !== "about:blank") view.reload(); });
document.getElementById("new-tab").addEventListener("click", () => createTab());
document.getElementById("new-private-tab").addEventListener("click", createPrivateTab);
document.getElementById("profile-select").addEventListener("change", event => { activeProfileId = event.target.value; localStorage.setItem(ACTIVE_PROFILE_KEY, activeProfileId); createTab(); });
document.getElementById("profile-add").addEventListener("click", addProfile);
document.getElementById("profile-delete").addEventListener("click", async () => {
  if (activeProfileId === "default") { securityStatus.textContent = "پروفایل پیش‌فرض قابل حذف نیست."; return; }
  if (tabs.some(tab => !tab.private && tab.profileId === activeProfileId)) { securityStatus.textContent = "ابتدا زبانه‌های این پروفایل را ببند."; return; }
  if (!window.confirm("داده‌های سایت، کوکی‌ها و ذخیره‌سازی این پروفایل پاک شود؟")) return;
  try {
    await window.ahmBrowser.profiles.clear(activeProfileId);
    profiles = profiles.filter(profile => profile.id !== activeProfileId);
    activeProfileId = "default";
    localStorage.setItem(ACTIVE_PROFILE_KEY, activeProfileId); saveProfiles(); renderProfiles(); createTab();
  } catch (error) { securityStatus.textContent = error.message; }
});
document.getElementById("tab-group").addEventListener("click", () => {
  const tab = activeTab();
  if (!tab) return;
  const name = window.prompt("نام گروه زبانه را وارد کن (خالی = گروه عمومی):", tab.group || "عمومی");
  if (name === null) return;
  tab.group = name.trim().slice(0, 40) || "عمومی";
  renderTabs(); saveTabSession();
});
document.querySelectorAll("[data-url]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.url)));
document.getElementById("repository-link").addEventListener("click", () => window.ahmBrowser.repository.open());
document.addEventListener("keydown", event => {
  const modifier = event.ctrlKey || event.metaKey;
  if (modifier && event.key.toLowerCase() === "t") { event.preventDefault(); createTab(); }
  else if (modifier && event.key.toLowerCase() === "w") { event.preventDefault(); closeTab(activeTabId); }
  else if (modifier && event.key.toLowerCase() === "l") { event.preventDefault(); address.focus(); address.select(); }
  else if (modifier && event.key === "Tab" && tabs.length > 1) {
    event.preventDefault();
    const index = tabs.findIndex(tab => tab.id === activeTabId);
    const next = (index + (event.shiftKey ? tabs.length - 1 : 1)) % tabs.length;
    activateTab(tabs[next].id);
  } else if (event.altKey && event.key === "ArrowLeft" && view.canGoBack()) view.goBack();
  else if (event.altKey && event.key === "ArrowRight" && view.canGoForward()) view.goForward();
});

const installPwaButton = document.getElementById("install-pwa");
let detectedPwa = null;
async function detectPwa(target = view) {
  if (target !== view) return;
  installPwaButton.hidden = true; detectedPwa = null;
  try {
    const details = await target.executeJavaScript(`(async () => {
      try {
        if (!window.isSecureContext) return null;
        const link = document.querySelector('link[rel~="manifest"]');
        if (!link) return null;
        const manifestUrl = new URL(link.href, location.href);
        if (manifestUrl.protocol !== "https:" || manifestUrl.origin !== location.origin) return null;
        const response = await fetch(manifestUrl.href, { credentials: "same-origin", cache: "no-store" });
        if (!response.ok) return null;
        const manifest = await response.json();
        const displayOptions = [...(Array.isArray(manifest.display_override) ? manifest.display_override : []), manifest.display];
        const display = displayOptions.find(x => ["standalone", "minimal-ui", "fullscreen"].includes(x));
        if (!display) return null;
        const start = new URL(manifest.start_url || "./", manifestUrl);
        const scope = new URL(manifest.scope || "./", start);
        if (start.protocol !== "https:" || scope.protocol !== "https:" || start.origin !== location.origin || scope.origin !== location.origin ||
            !(start.pathname === scope.pathname || start.pathname.startsWith(scope.pathname.endsWith("/") ? scope.pathname : scope.pathname + "/"))) return null;
        const name = String(manifest.name || manifest.short_name || document.title || location.hostname).trim().slice(0, 80);
        return name ? { name, startUrl: start.href, scope: scope.href, display } : null;
      } catch (_) { return null; }
    })()`);
    if (target !== view) return;
    if (details) { detectedPwa = details; installPwaButton.textContent = t("installPwa"); installPwaButton.hidden = false; }
  } catch (_) { if (target === view) installPwaButton.hidden = true; }
}
installPwaButton.addEventListener("click", async () => {
  if (!detectedPwa) return;
  installPwaButton.disabled = true;
  try {
    const result = await window.ahmBrowser.pwa.install(detectedPwa);
    securityStatus.textContent = "✓ " + result.name; installPwaButton.hidden = true;
  } catch (error) { securityStatus.textContent = error.message || "PWA installation failed"; }
  finally { installPwaButton.disabled = false; }
});
document.getElementById("save-bookmark").addEventListener("click",async()=>{
  const url=view.getURL();
  if(!(url.startsWith("https://")||url.startsWith("http://"))){securityStatus.textContent=t("secureNote");return;}
  try{await window.ahmBrowser.core.request("bookmarks.add",{title:document.title.split(" — ")[0]||new URL(url).hostname,url});securityStatus.textContent="★ "+t("saveBookmark");}
  catch(error){securityStatus.textContent=error.message;}
});
view.addEventListener("did-fail-load",e=>{if(e.errorCode===-200)securityStatus.textContent=t("certError");});
if (window.ahmBrowser?.security?.onCertificateError) {
  window.ahmBrowser.security.onCertificateError(({host,error})=>{
    securityStatus.textContent=t("certError")+" ("+host+" / "+error+")";
    securityStatus.dataset.state="error";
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
let currentDataPanelKind = "";
async function openDataPanel(kind) {
  currentDataPanelKind = kind;
  panel.hidden = true;
  dataPanel.hidden = false;
  dataTitle.textContent = kind === "bookmarks" ? t("bookmarks") : kind === "history" ? t("history") : kind === "pwas" ? "مدیریت وب‌اپ‌ها" : "مدیریت دانلودها";
  clearHistoryButton.hidden = kind !== "history";
  dataList.replaceChildren();
  dataStatus.textContent = "";
  try {
    const items = kind === "downloads" ? await window.ahmBrowser.downloads.list() : kind === "pwas" ? await window.ahmBrowser.pwa.list() : await window.ahmBrowser.core.request(kind + ".list", {});
    if (!items.length) {
      const li = document.createElement("li");
      li.textContent = kind === "downloads" ? "هنوز دانلودی ثبت نشده است." : kind === "pwas" ? "وب‌اپ نصب‌شده‌ای وجود ندارد." : t(kind === "bookmarks" ? "noBookmarks" : "noHistory");
      dataList.append(li);
      return;
    }
    for (const item of items) {
      const li = document.createElement("li");
      const details = document.createElement("div");
      if (kind === "downloads") {
        const name = document.createElement("strong"); name.textContent = item.filename || "download";
        const amount = item.totalBytes > 0 ? Math.min(100, Math.round((item.receivedBytes || 0) * 100 / item.totalBytes)) + "%" : ((item.receivedBytes || item.bytes || 0) + " bytes");
        const info = document.createElement("small"); info.textContent = item.status === "in-progress" || item.status === "paused" ? amount + " • " + item.status : (item.bytes || 0) + " bytes • SHA-256: " + (item.sha256 || "ناموجود") + " • " + (item.status || "");
        const source = document.createElement("small"); source.textContent = item.sourceUrl || "";
        if (item.status === "in-progress" || item.status === "paused") {
          const cancel = document.createElement("button"); cancel.type = "button"; cancel.textContent = "لغو دانلود";
          cancel.addEventListener("click", async () => { try { await window.ahmBrowser.downloads.cancel(item.id); await openDataPanel("downloads"); } catch (error) { dataStatus.textContent = error.message; } });
          details.append(name, info, source, cancel);
        } else {
          const reveal = document.createElement("button"); reveal.type = "button"; reveal.textContent = "نمایش در پوشه";
          reveal.disabled = !item.filePath;
          reveal.addEventListener("click", async () => { try { await window.ahmBrowser.downloads.reveal(item.filePath); } catch (error) { dataStatus.textContent = error.message; } });
          details.append(name, info, source, reveal);
        }
      } else if (kind === "pwas") {
        const openPwa = document.createElement("button"); openPwa.type = "button"; openPwa.textContent = "اجرای " + (item.name || "وب‌اپ");
        openPwa.addEventListener("click", async () => { try { await window.ahmBrowser.pwa.open(item.startUrl); } catch (error) { dataStatus.textContent = error.message; } });
        const removePwa = document.createElement("button"); removePwa.type = "button"; removePwa.textContent = "حذف از فهرست";
        removePwa.addEventListener("click", async () => { try { await window.ahmBrowser.pwa.remove(item.startUrl); await openDataPanel("pwas"); } catch (error) { dataStatus.textContent = error.message; } });
        const scope = document.createElement("small"); scope.textContent = item.scope || "";
        details.append(openPwa, scope); li.append(details, removePwa); dataList.append(li); continue;
      } else {
        const open = document.createElement("button");
        open.type = "button";
        open.textContent = item.title || item.url;
        open.addEventListener("click", () => { dataPanel.hidden = true; navigate(item.url); });
        const url = document.createElement("small");
        url.textContent = item.url;
        details.append(open, url);
      }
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
document.getElementById("downloads-button").addEventListener("click", () => openDataPanel("downloads"));
document.getElementById("pwa-manager-button").addEventListener("click", () => openDataPanel("pwas"));
window.ahmBrowser.downloads.onUpdated(() => { if (!dataPanel.hidden && currentDataPanelKind === "downloads") openDataPanel("downloads"); });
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
languageSelect.addEventListener("change",()=>{language=languageSelect.value;localStorage.setItem("ahm-language",language);
applyLanguage();renderEngines();
});

// AHM Weather: IP-based city suggestion is approximate and user-editable.
// The IP lookup provider receives the network IP; no GPS permission is requested.
const weatherCity=document.getElementById("weather-city");
const weatherResult=document.getElementById("weather-result");
const weatherState=document.getElementById("weather-state");
function weatherMessage(message,isError=false){weatherResult.textContent=message;weatherResult.dataset.error=isError?"true":"false";}
async function detectWeatherCity(){
  weatherState.textContent="در حال تشخیص تقریبی شهر از IP…";
  try{
    const response=await fetch("https://ipapi.co/json/",{headers:{Accept:"application/json"},cache:"no-store"});
    if(!response.ok)throw new Error("سرویس تشخیص IP پاسخ نداد.");
    const data=await response.json();
    if(!data.city)throw new Error("شهر از IP قابل تشخیص نبود.");
    weatherCity.value=data.city;
    localStorage.setItem("ahm-weather-city",data.city);
    weatherState.textContent=[data.city,data.country_name].filter(Boolean).join("، ");
    await loadWeather(data.city);
  }catch(error){weatherState.textContent="تشخیص خودکار ناموفق";weatherMessage(error.message,true);}
}
async function loadWeather(city){
  const name=String(city||"").trim();
  if(!name||name.length>80){weatherMessage("نام شهر را درست وارد کن.",true);return;}
  weatherState.textContent="در حال دریافت آب‌وهوا…";
  weatherMessage("در حال جست‌وجوی شهر و دریافت اطلاعات هواشناسی…");
  try{
    const geo=await fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(name)+"&count=1&language=fa&format=json");
    if(!geo.ok)throw new Error("سرویس مکان‌یابی شهر در دسترس نیست.");
    const places=(await geo.json()).results||[];
    if(!places.length)throw new Error("این شهر پیدا نشد؛ نام دیگری را امتحان کن.");
    const place=places[0];
    const query=new URLSearchParams({latitude:String(place.latitude),longitude:String(place.longitude),current:"temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",timezone:"auto"});
    const wx=await fetch("https://api.open-meteo.com/v1/forecast?"+query.toString());
    if(!wx.ok)throw new Error("دریافت وضعیت هوا ناموفق بود.");
    const data=await wx.json(),current=data.current;
    const descriptions={0:"آسمان صاف",1:"عمدتاً صاف",2:"نیمه‌ابری",3:"ابری",45:"مه",48:"مه یخ‌زده",51:"نم‌نم باران",53:"باران نم‌نم",55:"باران نم‌نم شدید",61:"باران سبک",63:"باران",65:"باران شدید",71:"برف سبک",73:"برف",75:"برف شدید",80:"رگبار",81:"رگبار باران",82:"رگبار شدید",95:"رعدوبرق",96:"رعدوبرق و تگرگ",99:"رعدوبرق و تگرگ شدید"};
    const label=[place.name,place.admin1,place.country].filter(Boolean).join("، ");
    weatherState.textContent=label;
    weatherMessage((descriptions[current.weather_code]||"وضعیت متغیر")+"\nدما: "+current.temperature_2m+"°C  •  احساس‌شده: "+current.apparent_temperature+"°C\nرطوبت: "+current.relative_humidity_2m+"٪  •  باد: "+current.wind_speed_10m+" km/h\nآخرین داده: "+current.time);
    weatherCity.value=place.name;
    localStorage.setItem("ahm-weather-city",place.name);
  }catch(error){weatherState.textContent="آب‌وهوا در دسترس نیست";weatherMessage(error.message,true);}
}
weatherCity.value=localStorage.getItem("ahm-weather-city")||"";
document.getElementById("weather-detect").addEventListener("click",detectWeatherCity);
document.getElementById("weather-refresh").addEventListener("click",()=>loadWeather(weatherCity.value));
weatherCity.addEventListener("keydown",event=>{if(event.key==="Enter")loadWeather(weatherCity.value);});
if(weatherCity.value)loadWeather(weatherCity.value);else { weatherState.textContent="برای حفظ حریم خصوصی، تشخیص شهر فقط با فشردن دکمه انجام می‌شود."; weatherMessage("نام شهر را دستی وارد کن یا برای تشخیص تقریبی از IP، دکمهٔ تشخیص شهر را بزن."); }
applyLanguage();renderEngines();renderProfiles();
if (!restoreTabSession()) createTab();


const proxyPanel=document.getElementById("proxy-panel");
const proxyMode=document.getElementById("proxy-mode");
const proxyFields=document.getElementById("proxy-fields");
const proxyStatus=document.getElementById("proxy-status");
let proxyAuthConfigured=false;
function syncProxyFields(){proxyFields.hidden=proxyMode.value!=="custom";}
async function openProxyPanel(){
  panel.hidden=true;dataPanel.hidden=true;proxyPanel.hidden=false;proxyStatus.textContent=t("proxyLoading");
  try{
    const p=await window.ahmBrowser.proxy.get();
    proxyMode.value=p.mode;document.getElementById("proxy-type").value=p.type||"http";
    document.getElementById("proxy-host").value=p.host||"";
    document.getElementById("proxy-port").value=String(p.port||8080);
    document.getElementById("proxy-bypass").value=p.bypass||"";
    proxyAuthConfigured=!!p.authConfigured;
    document.getElementById("proxy-user").value="";
    document.getElementById("proxy-password").value="";
    syncProxyFields();proxyStatus.textContent="";
  }catch(error){proxyStatus.textContent=error.message;proxyStatus.dataset.error="true";}
}
document.getElementById("proxy-button").addEventListener("click",openProxyPanel);
document.getElementById("close-proxy").addEventListener("click",()=>{proxyPanel.hidden=true;});
proxyMode.addEventListener("change",syncProxyFields);
document.getElementById("proxy-save").addEventListener("click",async()=>{
  proxyStatus.dataset.error="false";
  const username=document.getElementById("proxy-user").value;
  const password=document.getElementById("proxy-password").value;
  const settings={mode:proxyMode.value,type:document.getElementById("proxy-type").value,
    host:document.getElementById("proxy-host").value,port:document.getElementById("proxy-port").value,
    bypass:document.getElementById("proxy-bypass").value,username,password,
    keepExistingAuth:proxyAuthConfigured&&!username&&!password};
  try{
    const result=await window.ahmBrowser.proxy.set(settings);
    proxyAuthConfigured=!!result.authConfigured;
    document.getElementById("proxy-password").value="";
    proxyStatus.textContent=t("proxySaved");
    if(result.authConfigured&&!result.authPersisted)proxyStatus.textContent+=" (credentials kept for this session only)";
  }catch(error){proxyStatus.textContent=error.message;proxyStatus.dataset.error="true";}
});
document.getElementById("proxy-test").addEventListener("click",async()=>{
  proxyStatus.dataset.error="false";proxyStatus.textContent=t("proxyLoading");
  try{const result=await window.ahmBrowser.proxy.test();proxyStatus.textContent=t("proxyTestOk")+" HTTP "+result.statusCode;}
  catch(error){proxyStatus.textContent=t("proxyTestFail")+" "+error.message;proxyStatus.dataset.error="true";}
});


const developerPanel=document.getElementById("developer-panel");
document.getElementById("developer-button").addEventListener("click",async()=>{
  panel.hidden=true;dataPanel.hidden=true;proxyPanel.hidden=true;developerPanel.hidden=false;
  const target=document.getElementById("developer-info");target.replaceChildren();
  try{
    const info=await window.ahmBrowser.developer.info();
    const fields=[["devApp",info.appVersion],["devElectron",info.electronVersion],["devChromium",info.chromiumVersion],["devNode",info.nodeVersion],["devPlatform",info.platform],["devArch",info.arch]];
    for(const [key,value] of fields){const dt=document.createElement("dt");dt.textContent=t(key);const dd=document.createElement("dd");dd.textContent=String(value);target.append(dt,dd);}
    const protocol=document.createElement("p");protocol.textContent=t("devProtocol");target.append(protocol);
  }catch(error){target.textContent=error.message;}
});
document.getElementById("close-developer").addEventListener("click",()=>{developerPanel.hidden=true;});
document.getElementById("open-devtools").addEventListener("click",async()=>{
  try{await window.ahmBrowser.developer.openDevTools();}catch(error){document.getElementById("developer-info").textContent=error.message;}
});

const toolsPanel=document.getElementById("tools-panel");
const qrInput=document.getElementById("qr-input");
const qrImage=document.getElementById("qr-image");
const qrStatus=document.getElementById("qr-status");
const qrFormat=document.getElementById("qr-format");
qrFormat.addEventListener("change",()=>{const wifi=qrFormat.value==="wifi";document.getElementById("qr-text-fields").hidden=wifi;document.getElementById("qr-wifi-fields").hidden=!wifi;});
let qrDataUrl="";
function openTools(){panel.hidden=true;dataPanel.hidden=true;proxyPanel.hidden=true;developerPanel.hidden=true;toolsPanel.hidden=false;}
document.getElementById("tools-button").addEventListener("click",openTools);
document.getElementById("close-tools").addEventListener("click",()=>{toolsPanel.hidden=true;});
function showTool(name){
  const qr=name==="qr";
  document.getElementById("qr-tool").hidden=!qr;
  document.getElementById("ping-tool").hidden=name!=="ping";document.getElementById("dns-tool").hidden=name!=="dns";
}
document.getElementById("tool-qr-tab").addEventListener("click",()=>showTool("qr"));
document.getElementById("tool-ping-tab").addEventListener("click",()=>showTool("ping"));
document.getElementById("tool-dns-tab").addEventListener("click",()=>showTool("dns"));
document.getElementById("qr-generate").addEventListener("click",async()=>{
  let value=qrInput.value.trim();
  if(qrFormat.value==="wifi"){const ssid=document.getElementById("qr-wifi-ssid").value.trim();const password=document.getElementById("qr-wifi-password").value;const security=document.getElementById("qr-wifi-security").value;if(!ssid){qrStatus.textContent=t("qrEmpty");return;}const esc=s=>s.replace(/([\\;,:"])/g,"\\$1");value=`WIFI:T:${security};S:${esc(ssid)};P:${esc(password)};;`;}
  qrStatus.textContent="";qrImage.hidden=true;
  document.getElementById("qr-download").disabled=true;
  if(!value){qrStatus.textContent=t("qrEmpty");return;}
  try{qrDataUrl=await window.ahmBrowser.tools.qr(value);qrImage.src=qrDataUrl;qrImage.hidden=false;document.getElementById("qr-download").disabled=false;qrStatus.textContent=qrFormat.value==="wifi"?t("qrWifiReady"):t("qrReady");}
  catch(error){qrStatus.textContent=t("qrFailed")+" "+error.message;}
});
document.getElementById("qr-download").addEventListener("click",()=>{
  if(!qrDataUrl)return;
  const a=document.createElement("a");a.href=qrDataUrl;a.download="AHM-QR-Code.png";a.click();
});
document.getElementById("ping-run").addEventListener("click",async()=>{
  const target=document.getElementById("ping-target").value.trim();
  const count=Number(document.getElementById("ping-count").value)||3;
  const out=document.getElementById("ping-results");out.textContent=t("pingWorking");
  try{
    const result=await window.ahmBrowser.tools.ping(target,count);
    const fmt=n=>n===null?"—":n.toFixed(1)+" "+t("pingUnit");
    out.textContent=[
      t("pingSummary")+": "+result.url,
      t("pingAvg")+": "+fmt(result.averageMs),
      t("pingMin")+": "+fmt(result.minMs),
      t("pingMax")+": "+fmt(result.maxMs),
      t("pingLoss")+": "+result.failureRate+"%",
      t("pingStatus")+": "+result.statuses.join(", "),
      ...result.samples.map((s,i)=>"#"+(i+1)+": "+(s.ok?fmt(s.ms)+" HTTP "+s.status:s.error))
    ].join("\n");
  }catch(error){out.textContent=t("pingError")+" "+error.message;}
});

document.getElementById("dns-run").addEventListener("click",async()=>{
  const host=document.getElementById("dns-target").value.trim();
  const out=document.getElementById("dns-results");out.textContent=t("dnsWorking");
  try{const result=await window.ahmBrowser.tools.dns(host);out.textContent=Object.entries(result).map(([k,v])=>k+": "+JSON.stringify(v)).join("\n");}
  catch(error){out.textContent=t("dnsError")+" "+error.message;}
});
