# AHM Browser — Security & Extensions
# امنیت و افزونه‌ها

## Windows — وضعیت فعلی
- رابط مدیریت افزونه اضافه شده است.
- کاربر پوشه استخراج‌شده را دستی انتخاب می‌کند؛ manifest.json باید در ریشه پوشه باشد.
- فقط Manifest V3 پذیرفته می‌شود.
- مجوزها و دامنه‌های درخواستی پیش از نصب نمایش داده می‌شوند و نصب نیازمند تأیید صریح است.
- پوشه افزونه در فضای داده محلی AHM کپی می‌شود و پس از اجرای دوباره برنامه بارگذاری می‌شود.
- دسترسی افزونه به file:// غیرفعال است.
- نصب، حذف و فهرست افزونه‌ها از رابط AHM انجام می‌شود.

## محدودیت Electron
Electron فقط زیرمجموعه‌ای از Chrome Extensions API را پشتیبانی می‌کند. API بارگذاری Electron فقط پوشه unpacked را می‌پذیرد؛ فایل .crx مستقیماً قابل بارگذاری نیست.
1. اگر افزونه ZIP است، آن را با ابزار معتبر سیستم‌عامل استخراج کن.
2. در AHM گزینه افزونه‌ها و سپس انتخاب پوشه افزونه را بزن.
3. پوشه‌ای را انتخاب کن که manifest.json مستقیماً داخل آن باشد.
4. مجوزها را بررسی و فقط در صورت اعتماد نصب را تأیید کن.

فایل CRX را تغییر نام نده و ZIP فرض نکن؛ قالب CRX ساختار و امضای مخصوص دارد. پشتیبانی مستقیم CRX به میزبان Chromium/CEF با اعتبارسنجی بسته و امضا نیاز دارد.

## Android
Android System WebView فعلی میزبان افزونه‌های Chrome نیست. پشتیبانی اندروید به ادغام Chromium و طراحی جداگانه مدیریت افزونه نیاز دارد و فعلاً فعال نیست.

کنترل‌های امنیتی فعلی اندروید شامل HTTPS-only، رد cleartext traffic در Manifest، غیرفعال‌کردن file/content access، مسدودسازی mixed content و پنجره‌های جدید، رد درخواست مجوزهای وب، غیرفعال‌کردن کوکی‌های شخص ثالث و لغو اتصال در خطای گواهی SSL است. این کنترل‌ها باید روی نسخه‌های واقعی Android و WebView آزمایش شوند.

## کنترل‌های امنیتی فعلی دسکتاپ
- nodeIntegration: false
- contextIsolation: true
- sandbox: true
- webSecurity: true
- allowRunningInsecureContent: false
- حذف preload از محتوای WebView
- رد ناوبری به طرح‌های غیر HTTP/HTTPS (به‌جز about:blank)
- مسدودسازی popupها
- رد مجوزهای وب در حالت پیش‌فرض
- allowFileAccess: false برای افزونه‌ها
- اعتبارسنجی فرستنده IPC برای عملیات افزونه
- رد symlink، محدودیت ۱۰هزار فایل و سقف حجم ۱۰۰ مگابایت
- بررسی Manifest V3 و تأیید کاربر قبل از بارگذاری

این کنترل‌ها کاهش‌دهنده ریسک‌اند، نه تضمین امنیت مطلق. افزونه نصب‌شده همچنان می‌تواند به سایت‌هایی که مجوزشان را گرفته دسترسی داشته باشد.

## مجوزهای پرخطر
debugger، nativeMessaging، proxy، management، webRequestBlocking و دسترسی میزبان گسترده مانند <all_urls> یا *://*/* نیازمند هشدار برجسته‌اند.

## مسیر حرفه‌ای بعدی
1. Windows: میزبان بومی CEF یا Chromium با process isolation و Sandbox فعال؛ CEF فورک اختصاصی AHM نیست.
2. CRX: اعتبارسنجی ساختار CRX، امضای بسته، شناسه افزونه و جلوگیری از دستکاری پیش از نصب.
3. Extension runtime: آزمون جداگانه APIهای storage، tabs، scripting، action، permissions، declarativeNetRequest، alarms و service workerها.
4. Permission UX: دسترسی حداقلی، مجوز اختیاری، لغو مجوز، فهرست دامنه‌های مجاز و هشدار تغییر مجوز.
5. Android: ساخت و نگهداری Chromium برای Android و سپس طراحی نصب و جداسازی افزونه.

## معیار پذیرش امنیت
- آزمون ورودی‌های خراب، manifest ناقص، symlink و بسته‌های حجیم.
- آزمون رد schemeهای javascript:, file:, data: و URLهای دارای credentials.
- آزمون IPC برای جلوگیری از نصب/حذف افزونه از صفحات وب.
- آزمون مجوزها، پروفایل خصوصی و عدم دسترسی افزونه به فایل محلی.
- تحلیل وابستگی‌ها و ممیزی مستقل پیش از ادعای امنیت بسیار بالا.

## منابع
- https://www.electronjs.org/docs/latest/tutorial/security/
- https://www.electronjs.org/docs/latest/api/extensions
- https://www.electronjs.org/docs/latest/api/extensions-api
- https://chromium.googlesource.com/chromium/src/+/main/extensions/docs/security_faq.md
- https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions
