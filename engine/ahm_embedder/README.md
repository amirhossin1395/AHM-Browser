# AHM Native Embedder

این پوشه محل پیاده‌سازی Embedder اختصاصی AHM در همین مخزن است. هدف، اتصال مستقیم رابط و سرویس‌های AHM به Chromium Content API است؛ نه ساخت یک مرورگر جداگانه در مخزن دیگر.

## وضعیت فعلی

- این پوشه نقطهٔ شروع معماری و قرارداد توسعه است.
- parser بومی C++ برای scheme محلی `ahmprotocol://` در `engine/include/ahm/protocol.h` و `engine/src/protocol.cpp` اضافه شده و تست‌های مستقل آن در `engine/tests/protocol_tests.cpp` قرار دارند.
- parser فقط routeهای allowlist شده را می‌پذیرد و مسیرهای مبهم، query/fragment، percent-encoding، traversal، پورت و userinfo را رد می‌کند؛ هنوز به Chromium URL handler ثبت نشده است.
- دریافت سورس Chromium و pin نسخه در `../chromium/` قرار دارد.
- ساخت Content Shell در سه هدف، فقط مرحلهٔ bootstrap است و به‌معنی تکمیل Embedder محصول نیست.
- برنامهٔ دسکتاپ فعلی همچنان Electron و Chromium همراه آن را استفاده می‌کند.
- برنامهٔ Android فعلی همچنان Android System WebView را استفاده می‌کند.
- هنوز Embedder اختصاصی AHM به‌صورت محصول قابل اجرا و آزموده‌شده وجود ندارد.

## هدف فنی

ساخت یک میزبان بومی چندفرایندی بر پایهٔ Chromium Content API که مسئولیت‌های زیر را بر عهده بگیرد:

1. راه‌اندازی و خاموش‌سازی Chromium از طریق Content Main.
2. پیاده‌سازی BrowserClient و lifecycle مرورگر.
3. ساخت و مدیریت WebContents برای هر تب.
4. مدیریت BrowserContext و جداسازی پروفایل‌ها.
5. اتصال navigation، permission، download و storage به سیاست‌های AHM.
6. اتصال رابط بومی هر سیستم‌عامل به WebContents.
7. حفظ sandbox، Site Isolation و اعتبارسنجی TLS در build انتشار.

## نقشهٔ توسعه

### E0: Chromium bootstrap
- [x] ثبت revision دقیق upstream
- [x] اسکریپت‌های sync و build برای Content Shell
- [ ] اجرای build کامل Chromium روی ماشین‌های هدف و ثبت log و artifact
- [x] افزودن CI برای کامپایل و تست C++ core روی Linux و Windows (نتیجهٔ اجرای CI هنوز تأیید نشده است)

### E1: Native host
- [x] parser بومی C++ برای routeهای داخلی AHM و تست‌های رد ورودی ناامن
- [ ] ثبت امن `ahmprotocol://` به‌عنوان handler بومی در Chromium Content
- [x] ساخت executable bootstrap میزبان با ContentMain و Content Shell delegate (فقط milestone توسعه)
- [x] افزودن AHMContentMainDelegate اولیه بر پایهٔ ShellMainDelegate (مرحلهٔ انتقالی؛ هنوز مستقل نیست)
- [x] افزودن AHMContentBrowserClient اولیه با User-Agent اختصاصی، مبتنی بر ShellContentBrowserClient
- [ ] پیاده‌سازی کامل AHMContentBrowserClient بدون وابستگی به Content Shell
- [ ] ثبت lifecycle و shutdown اختصاصی AHM
- [ ] تست راه‌اندازی و خروج روی Linux و Windows
- [ ] سبزشدن CI برای parser و core C++ قبل از ادغام

### E2: Browser window و tabs
- [ ] ساخت پنجرهٔ بومی و surface مناسب هر سیستم‌عامل
- [ ] ایجاد و بستن WebContents
- [ ] ناوبری، back/forward/reload و رویدادهای بارگذاری
- [ ] اتصال رابط کاربری AHM به API میزبان

### E3: پروفایل و امنیت
- [ ] BrowserContext مستقل برای هر پروفایل
- [ ] سیاست مجوزها و دانلودها
- [ ] sandbox و Site Isolation فعال و آزموده‌شده
- [ ] تست TLS، کوکی‌ها، cache و جداسازی نشست‌ها

### E4: پلتفرم‌ها
- [ ] Linux native embedder
- [ ] Windows native embedder
- [ ] Android native Chromium integration با lifecycle و JNI
- [ ] تست روی دستگاه واقعی Android

## قواعد فنی

- نسخهٔ Chromium فقط از `../chromium/CHROMIUM_REVISION` خوانده شود.
- Chromium source و خروجی‌های حجیم build داخل Git commit نشوند.
- از APIهای عمومی `content/public` استفاده شود؛ از دست‌کاری مستقیم کد Blink/V8 اجتناب شود مگر با نیاز مستند.
- هیچ‌گاه sandbox را برای سبزشدن build خاموش نکنید.
- هیچ‌گاه خطاهای گواهی TLS را نادیده نگیرید.
- تا وقتی هر پلتفرم واقعاً build و روی دستگاه/سیستم هدف آزمایش نشده، آن پلتفرم پشتیبانی‌شده اعلام نشود.

## منابع رسمی

- Chromium Content API: https://chromium.googlesource.com/chromium/src/+/main/content/public/
- Linux build: https://chromium.googlesource.com/chromium/src/+/main/docs/linux/build_instructions.md
- Windows build: https://chromium.googlesource.com/chromium/src/+/main/docs/windows_build_instructions.md
- Android build: https://chromium.googlesource.com/chromium/src/+/main/docs/android_build_instructions.md
