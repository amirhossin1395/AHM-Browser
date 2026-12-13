# وضعیت واقعی پیاده‌سازی AHM Browser

Copyright © 2026 AHM

این فایل وضعیت کد را از برنامه‌های آینده جدا می‌کند. «پیاده‌سازی شده» به معنی «تست‌شده در همهٔ دستگاه‌ها» یا «آمادهٔ انتشار عمومی» نیست.

## رابط دسکتاپ

| قابلیت | وضعیت |
|---|---|
| رابط فارسی و تب‌های دسکتاپ | موجود؛ محتوای وب از Electron webview و Chromium همراه Electron رندر می‌شود، نه از native Content embedder جدید |
| دانلودها، افزونه‌ها، حالت مطالعه و تصویر در تصویر | پیاده‌سازی پایه؛ تاریخچهٔ دریافت محلی و پاک‌کردن آن اضافه شده؛ پوشش سازگاری نیازمند تست بیشتر |
| AHM Shield و LinkGuard | پیاده‌سازی پایه موجود؛ نیازمند آزمون امنیتی و کارایی |
| AHM Vault محلی رمزگذاری‌شده | پیاده‌سازی پایه موجود |
| پنل حساب، ثبت‌نام نام کاربری/گذرواژه | رابط و IPC اضافه شده؛ اتصال به API جدید نیازمند انتشار Worker |
| ورود و پیوند GitHub | مسیر رابط و ذخیرهٔ امن نشست اضافه شده؛ آزمون یکپارچهٔ نسخهٔ جدید لازم |
| همگام‌سازی رمزگذاری‌شدهٔ کلاینت | هنوز پیاده‌سازی نشده |

## Android

| قابلیت | وضعیت |
|---|---|
| حداقل نسخه | Android 11 / API 30 (minSdk 30) |
| نسخهٔ کامپایل و هدف رفتاری | Android 17 / API 37 (compileSdk 37, targetSdk 37) |
| محدودهٔ سازگاری هدف | Android 11 تا 17؛ نیازمند آزمون runtime روی APIهای 30 تا 37 |
| ساخت Debug با API 37 | در commit `d4fb491` ساخت Debug و تست واحد Android API 37 موفق شدند و artifact آزمایشی APK با نام `ahm-browser-android-debug-qa` تولید شد |
| دریافت لینک HTTP/HTTPS و ارتقای HTTP به HTTPS | اضافه شده؛ سیاست مشترک اعتبارسنجی URL برای حالت عادی و خصوصی با تست‌های JUnit اضافه شده است |
| نشانک‌ها و تاریخچهٔ محلی | لایهٔ SQLite و رابط اولیه اضافه شده؛ کامپایل Debug اندروید روی commit `2b10066` در CI موفق شد؛ آزمون runtime و دستگاه واقعی باقی است |
| حالت خصوصی | Activity و فرایند جدا با WebView data directory مجزا اضافه شده؛ آزمون runtime باقی است |
| مرور وب، Reader، ترجمه و PiP | پیاده‌سازی پایه موجود |
| کنترل مجوزها و خطای گواهی TLS | تنظیم شده؛ نیازمند تست دستگاه واقعی |
| پنل حساب اختیاری برای همگام‌سازی | رابط بومی و ذخیرهٔ نشست با Android Keystore اضافه شده؛ استفادهٔ پایه بدون ورود طراحی شده است |
| موتور بومی Chromium | هنوز جایگزین System WebView نشده |
| بستهٔ امضاشدهٔ انتشار و بررسی فروشگاه | انجام نشده |

## سیاست حساب و داده‌ها

- ساخت حساب و ورود برای استفادهٔ عادی از مرورگر اجباری نیست.
- حساب AHM فقط برای فعال‌سازی همگام‌سازی ابری بین دستگاه‌هاست.
- داده‌های مرورگر به‌صورت محلی قابل استفاده‌اند و ارسال ابری باید با انتخاب روشن کاربر انجام شود.
- همگام‌سازی رمزگذاری‌شدهٔ سرتاسری سمت کلاینت هنوز پیاده‌سازی نشده است.

## موتور Chromium و پروتکل

| قابلیت | وضعیت |
|---|---|
| C++20 engine facade و مدیریت تب مستقل از UI | پیاده‌سازی شده و تست‌های پایه دارد؛ هنوز renderer یا backend رندر واقعی ندارد |
| اعتبارسنجی authority/host/port در سیاست URL بومی | پیاده‌سازی و تست شده؛ CI لینوکس و ویندوز در اجرای قبلی موفق شده‌اند |
| parser صفحات داخلی ahmprotocol:// | پیاده‌سازی Go و C++ و تست‌های پایه موجود |
| ثبت handler داخلی در Chromium Content | انجام نشده |
| Chromium Content bootstrap بومی Linux/Windows | هدف GN و ContentMain executable اضافه شده؛ ساخت کامل Chromium هنوز اجرا و خروجی بررسی نشده است |
| AHMContentMainDelegate / AHMContentBrowserClient اولیه | پیاده‌سازی شده؛ به ShellMainDelegate و ShellContentBrowserClient وابسته است و فعلاً User-Agent را سفارشی می‌کند |
| WebContents مستقل برای هر تب | کلاس مدیریت WebContents، پروفایل تب و ناوبری HTTP(S) اضافه شده؛ هنوز با Chromium قفل‌شده کامپایل/اجرا و به UI وصل نشده است |
| BrowserContext مستقل AHM | کلاس AHMProfileContext با مسیر دائمی و مسیر موقت private اضافه شده؛ هنوز با Chromium قفل‌شده کامپایل/اجرا و از BrowserMainParts ساخته نمی‌شود |
| مدیریت پروفایل | ProfileManager با factory تزریقی، مالکیت context، جداسازی مسیرهای دائمی و ترتیب shutdown اضافه شده؛ اتصال به چرخهٔ عمر مرورگر باقی است |
| delegateهای permission، download، SSL state و zoom | هنوز پیاده‌سازی نشده‌اند؛ سرویس‌های اختیاری context فعلاً nullptr هستند |
| اتصال پنجرهٔ بومی و رابط AHM به WebContents | انجام نشده |
| Chromium Content embedder مستقل AHM | انجام نشده؛ BrowserMainParts و چرخهٔ عمر مستقل لازم‌اند |
| تست sandbox، Site Isolation و GPU روی هر پلتفرم | انجام نشده |

## حساب و همگام‌سازی

| قابلیت | وضعیت |
|---|---|
| GitHub OAuth فعلی | روی Worker موجود قبلاً آزمایش موفق شده |
| username/password در Worker | منبع جدید نوشته شده؛ هنوز روی Worker زنده منتشر نشده |
| پیوند GitHub به حساب AHM | در منبع Worker اضافه شده؛ هنوز منتشر و یکپارچه‌آزمایی نشده |
| ابطال نشست‌ها و حذف حساب | در منبع Worker اضافه شده؛ هنوز منتشر و یکپارچه‌آزمایی نشده |
| همگام‌سازی قدیمی v1 | قبلاً smoke test شده؛ payload آن رمزگذاری سرتاسری ندارد |
| API همگام‌سازی رمز‌شده v2 | در منبع Worker نوشته شده؛ کلاینت رمزگذاری و تست دو دستگاه هنوز باقی است |
| بازیابی گذرواژه | هنوز پیاده‌سازی نشده |

## CI و آزمون سازگاری

- workflow اندروید برای کامپایل با Android SDK 37 تنظیم شده است؛ سورس را از آرشیو رسمی GitHub و با SHA دقیق head می‌گیرد تا با قالب SHA-256 مخزن سازگار باشد.
- اجرای Android validation روی commit `120178d` در مرحلهٔ Checkout شکست خورد و اصلاً به نصب SDK یا Gradle نرسید؛ workflow سپس برای سازگاری با قالب SHA-256 مخزن به دریافت آرشیو رسمی GitHub تغییر یافت. در commit `d4fb491` هر چهار job کیفیت شامل Android API 37، Go، Desktop و Worker موفق شدند؛ اجرای موتور C++ نیز روی Linux و Windows موفق بود.
- workflow کیفیت APK آزمایشی Debug را با نام `ahm-browser-android-debug-qa` و مهلت نگهداری ۷ روزه بارگذاری کرد (artifact run `49075710946`، تا ۲۰ دسامبر ۲۰۲۶). این فایل فقط برای QA است و خروجی Release یا مایکت نیست.
- اجرای قبلی هستهٔ C++ روی Linux و Windows موفق شده است.
- در اجرای commit `615d905`، تست‌های دسکتاپ، Go، Worker، Android API 37 و هستهٔ C++ روی Linux و Windows سبز شدند.
- workflow هستهٔ C++ اسکریپت‌های Chromium و تست‌های core را بررسی می‌کند؛ سورس کامل Chromium را دریافت و target بومی را build نمی‌کند.
- اجرای CI روی HEAD شاخه، commit `2b10066`، در runهای `49075901208` و `49075901204` موفق شد: Worker، Android API 37 Debug compile، Go، Desktop و C++20 روی Windows/Linux همگی سبز شدند. این اجرا همچنان full Chromium checkout یا build هدف `ahm_chromium_bootstrap` را انجام نمی‌دهد؛ بنابراین موفقیت آن، تأیید embedder نیست.
- اجرای CI روی HEAD شاخه، commit `8036e244`، موفق شد: هستهٔ C++20 روی Windows و Linux build و تست شد؛ تست staging کامل overlay گذشت؛ Go، Desktop، Worker و Android API 37 Debug compile نیز موفق شدند. اجراها: Native Engine `49076483412` و `49076486859`؛ Android/Go `49076486873`. این نتایج هنوز full Chromium checkout/build یا اجرای مرورگر embedder را ثابت نمی‌کنند.
- کلاس‌های WebContentsTabs، AHMProfileContext و ProfileManager هنوز با revision قفل‌شدهٔ Chromium کامپایل نشده‌اند.
- موفقیت کامپایل API 37 سازگاری نصب و اجرای واقعی روی تمام نسخه‌های Android 11 تا 17 را ثابت نمی‌کند.
- ماتریس آزمون runtime باید روی APIهای 30 تا 37 و چند دستگاه/اندازهٔ صفحه اجرا شود.

## موانع انتشار عمومی

- ساخت کامل Chromium و اجرای target بومی روی Linux و Windows.
- ایجاد ProfileManager از BrowserMainParts و تست جداسازی واقعی داده‌ها.
- اتصال WebContents به پنجره و رابط کاربری AHM.
- پیاده‌سازی delegateهای مجوز، دانلود، SSL و سایر سرویس‌های لازم.
- پیاده‌سازی و آزمون رمزگذاری سمت کلاینت و تعارض‌های sync.
- آزمون runtime روی Android 11 تا 17 و سازگاری پنجره‌های بزرگ Android 17.
- تست فیزیکی Android، امضای release و بررسی artifact.
- تست سازگاری وب، دسترس‌پذیری، عملکرد و ممیزی مستقل امنیت.
- انتشار سیاست حریم خصوصی نهایی و تکمیل اطلاعات فروشگاه‌ها.

تا عبور از این موارد، AHM Browser یک پروژهٔ فعال در حال توسعه است و نباید به‌عنوان مرورگر نهایی، کاملاً امن یا تأییدشدهٔ فروشگاه‌ها معرفی شود.

## ممیزی تکمیلی شاخهٔ توسعه در ۱۳ دسامبر ۲۰۲۶

- HEAD شاخهٔ `feature/ahm-completion-foundation` در زمان ممیزی `b9b7f08a15fb8f07ecc7b0700940bbdde2e927c18b1e0d69c3c0a630bf68e5d0` بود؛ PR شمارهٔ ۵ باز و Draft است.
- دو workflow روی همین HEAD با موفقیت پایان یافتند: Native Engine run `49076679478` و Android/Go validation run `49076679480`. این نتیجه فقط تست‌های تعریف‌شده در workflowها را تأیید می‌کند، نه build کامل Chromium.
- بازبینی اسکریپت `engine/chromium/build-android.sh` نشان داد که در وضعیت فعلی target عمومی `content_shell_apk` را می‌سازد و خروجی را `ContentShell.apk` می‌نامد؛ این اسکریپت AHM Android embedder یا APK محصولی را build نمی‌کند. بنابراین هر تعبیر قبلی از آن به‌عنوان APK بومی AHM نادرست است.
- فایل `engine/ahm_embedder/chromium/BUILD.gn` فقط target دسکتاپ `ahm_chromium_bootstrap` را تعریف می‌کند، آن هم با `testonly = true` و وابستگی به Content Shell. target اختصاصی Android، JNI و lifecycle بومی Android در این overlay وجود ندارد.
- `engine/chromium/build-linux.sh` و `build-windows.ps1` تلاش می‌کنند target آزمایشی bootstrap را بسازند؛ تا زمانی که این دو اسکریپت با checkout واقعی revision قفل‌شده اجرا و خروجی runtime تأیید نشوند، نباید از «ساخت موفق موتور مستقل» صحبت کرد.
- گام فنی مسدودکننده: طراحی و پیاده‌سازی embedder واقعی AHM بدون ارث‌بری از Content Shell، تعریف targetهای مستقل Linux/Windows و Android، سپس افزودن CI واقعی برای sync سورس Chromium و GN/Ninja build. حفظ sandbox، TLS و Site Isolation الزامی است.


## بازبینی CI در ۱۳ دسامبر ۲۰۲۶، commit `b0ff8d809772c5ac53dfd053f9479782649ad79639321a28939e058b8f163954`

- اجرای Android/Go با شناسهٔ `49077422533` کامل شد و هر چهار job موفق بودند: Android API 37 Debug compile و unit tests، Go protocol/service tests، Desktop syntax/unit tests و Cloudflare Worker syntax.
- اجرای Native Engine با شناسهٔ `49077422528` کامل شد و هر دو job موفق بودند: Windows MSVC build/tests و Linux C++20 build/tests.
- اجرای guardrails با شناسهٔ `49077422484` نیز موفق بود. این بررسی، syntax اسکریپت‌ها، برچسب‌گذاری صادقانهٔ APK آزمایشی Content Shell، testonly بودن bootstrap وابسته به Content Shell و حضور فایل‌های embedder در GN را کنترل می‌کند.
- PR شمارهٔ ۵ همچنان باز، Draft و ادغام‌نشده است.
- این نتایج، موفقیت تست‌های تعریف‌شده در CI را تأیید می‌کنند؛ full Chromium checkout، ساخت GN/Ninja برای AHM embedder، اجرای runtime موتور مستقل، Android embedder/JNI یا APK محصولی AHM را اثبات نمی‌کنند.


## اصلاح مستندات معماری موتور در ۱۳ دسامبر ۲۰۲۶

- `engine/chromium/README.md` اصلاح شد تا خروجی هر پلتفرم را دقیق تفکیک کند: Linux/Windows هدف آزمایشی `ahm_chromium_bootstrap` وابسته به Content Shell و Android خروجی upstream با نام `ContentShell.apk` است.
- `engine/README.md` اصلاح شد تا صریحاً اعلام کند C++20 فعلی backend رندر نیست، Android همچنان System WebView دارد و موتور مستقل محصولی AHM هنوز ساخته نشده است.
- هیچ‌یک از این تغییرات ادعای تکمیل موتور یا انتشار محصول ندارند؛ هدف جلوگیری از برداشت اشتباه دربارهٔ خروجی‌های smoke-test است.



## خط لولهٔ امضای انتشار Android در ۱۳ دسامبر ۲۰۲۶

- workflow دستی `.github/workflows/android-signed-release.yml` اضافه شد. این workflow فقط با اجرای دستی از Actions شروع می‌شود، کلید را از GitHub Actions Secrets می‌خواند، APK و AAB نوع Release را می‌سازد و امضای APK را با `apksigner verify` بررسی می‌کند.
- راهنمای تنظیم امن رازها در `docs/ANDROID_RELEASE_SIGNING.md` ثبت شد.
- workflow چهار secret لازم دارد: `AHM_RELEASE_KEYSTORE_BASE64`، `AHM_RELEASE_STORE_PASSWORD`، `AHM_RELEASE_KEY_ALIAS` و `AHM_RELEASE_KEY_PASSWORD`. هیچ کلید یا رمزی در مخزن قرار نگرفته است.
- این workflow هنوز اجرا نشده است؛ تا زمانی که مالک مخزن این چهار secret را در GitHub تنظیم نکند، APK/AAB امضاشده‌ای تولید نشده است. ابزار اتصال فعلی امکان ثبت secretهای مخزن را ندارد و نباید مقادیر خصوصی در گفتگو فرستاده شوند.
- خروجی workflow فقط artifact است و انتشار خودکار در GitHub Releases یا فروشگاه انجام نمی‌دهد.
