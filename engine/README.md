# AHM Engine — وضعیت مهندسی

## تعریف موتور

**AHM Engine شاخهٔ اختصاصی AHM بر پایهٔ Chromium است.** رندر HTML/CSS با Blink و اجرای JavaScript با V8 انجام می‌شود. هدف ساخت موتور وب از صفر نیست؛ هدف سفارشی‌سازی و بسته‌بندی Chromium با رابط‌ها، سیاست‌ها و سرویس‌های اختصاصی AHM است.

## وضعیت واقعی

- کد C++20 موجود، قرارداد اولیهٔ میزبان موتور و سیاست URL است؛ موتور رندر یا backend واقعی ندارد.
- پوشهٔ `engine/chromium/` نسخهٔ دقیق Chromium را pin می‌کند و اسکریپت‌های sync/build دارد.
- هدف Linux و Windows به نام `ahm_chromium_bootstrap` فعلاً `testonly = true` است و به Content Shell وابستگی دارد. این هدف هنوز با full Chromium build در CI کامپایل و اجرا نشده است.
- اسکریپت Android فقط upstream `content_shell_apk` را به‌عنوان smoke test می‌سازد و خروجی آن `ContentShell.apk` است؛ این APK محصول AHM نیست و Android embedder/JNI اختصاصی وجود ندارد.
- دسکتاپ فعلی همچنان از Electron و Chromium همراه آن استفاده می‌کند.
- Android فعلی همچنان از Android System WebView استفاده می‌کند.
- بنابراین AHM هنوز موتور Chromium مستقل و محصولی ندارد.

## اجزای معماری هدف

- **Chromium / Blink / V8:** موتور وب و رندر صفحات.
- **C++20:** میزبان بومی، چرخهٔ عمر موتور، تب‌ها و APIهای سیستم‌عامل.
- **C:** رابط ABI محدود در بخش‌های لازم.
- **Go:** سرویس‌های برنامه مانند تنظیمات، پروفایل، تشخیص سلامت و به‌روزرسانی؛ Go موتور رندر نیست.
- **Kotlin/Java + JNI:** چرخهٔ عمر Android و اتصال به موتور بومی.
- **HTML/CSS/JavaScript:** رابط کاربری مرورگر.

## شروع ساخت

راهنمای نسخهٔ pin شده و اسکریپت‌ها در [engine/chromium/README.md](chromium/README.md) هستند.

از ریشهٔ مخزن:

```bash
bash engine/chromium/sync.sh
bash engine/chromium/build-linux.sh
```

Android smoke test روی Linux:

```bash
bash engine/chromium/build-android.sh
```

Windows با PowerShell:

```powershell
.\engine\chromium\build-windows.ps1
```

این اسکریپت‌ها full Chromium build را در GitHub Actions اثبات نمی‌کنند. سورس Chromium بسیار بزرگ است و بیرون مخزن AHM در cache توسعه نگهداری می‌شود.

## گام‌های لازم برای موتور مستقل

1. بررسی APIهای دقیق revision قفل‌شده و ساخت واقعی سورس Chromium با GN/Ninja.
2. جایگزینی ShellMainDelegate و ShellContentBrowserClient با delegate/clientهای اختصاصی AHM.
3. پیاده‌سازی BrowserMainParts و چرخهٔ عمر processها.
4. ایجاد BrowserContext و StoragePartition و جداسازی واقعی پروفایل/حالت خصوصی.
5. اتصال WebContents به پنجره و رابط native.
6. پیاده‌سازی delegateهای مجوز، دانلود، SSL state، zoom، find و external protocol.
7. ساخت Android embedder با JNI و lifecycle بومی و جایگزینی System WebView فقط پس از آزمون.
8. آزمون sandbox، Site Isolation، TLS، GPU، crash recovery، کارایی و سازگاری وب.

## معیار پذیرش

تا وقتی Chromium، embedder مستقل، سرویس‌ها و بسته‌های هر سه پلتفرم واقعاً ساخته و آزموده نشده‌اند، AHM Engine مستقل «آماده» محسوب نمی‌شود.
