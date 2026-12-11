<!-- © 2026 AHM Browser -->

# AHM Browser — Security & Extensions
# امنیت و افزونه‌ها

## بررسی فایل‌ها هنگام نصب افزونه در دسکتاپ\n- تمام فایل‌های پوشه افزونه به‌صورت streaming با SHA-256 هش می‌شوند.\n- symlink، فایل‌های غیرعادی، عمق/تعداد بیش از حد، حجم بیش از حد و manifest نامعتبر رد می‌شوند.\n- اثر انگشت مجموعه پیش و پس از کپی به پوشه نصب دوباره محاسبه و مقایسه می‌شود؛ در صورت تفاوت، نصب متوقف می‌شود.\n- مجوزها، میزبان‌ها و مجوزهای پرخطر پیش از نصب برای کاربر نمایش داده می‌شوند.\n- این بررسی یکپارچگی و ساختار است، نه تشخیص ویروس؛ امضای ناشر و ضدبدافزار هنوز باید اضافه شوند.\n\n## Windows — وضعیت فعلی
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

## Linux
Linux uses the same Electron desktop shell and therefore shares the Windows desktop UI, extension-folder workflow, search engine settings and language selector. Linux release targets are AppImage, DEB and RPM. The host distribution's security updates, certificate store and sandbox/runtime environment remain relevant; package format alone does not provide a sandbox.

## TLS / HTTPS
- Chromium performs TLS certificate verification using its network stack and the platform trust configuration. AHM does not install its own root CA and does not provide a certificate bypass.
- The desktop app explicitly rejects Electron `certificate-error` events with `callback(false)` and reports the host/error to the UI. Never add a user-facing 'ignore certificate error' button.
- Manually entered `http://` addresses are upgraded to `https://` first. There is no automatic HTTP downgrade fallback; if the site does not support HTTPS, the user must consciously choose another route outside this strict-first navigation flow.
- HTTP pages are labelled as insecure. HTTPS in the address bar alone is not presented as proof that a website is trustworthy or malware-free.
- Chromium handles certificate chain, expiry, hostname and trust validation; additional QA must cover expired, self-signed, hostname-mismatch and revoked/unknown-issuer cases on supported OSes.

## Interface languages and search
The desktop UI includes Persian, English, Arabic, Simplified Chinese, French and Russian. Persian and Arabic use RTL layout. Search engines include Google, Bing, Yahoo, DuckDuckGo, Wikipedia and GitHub; custom providers must use HTTPS and a `%s` or `{searchTerms}` placeholder.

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
