# AHM Engine — وضعیت مهندسی

## تعریف موتور
**AHM Engine شاخهٔ اختصاصی AHM بر پایهٔ Chromium است.** رندر HTML/CSS با Blink و اجرای JavaScript با V8 انجام می‌شود. هدف ساخت یک موتور وب از صفر نیست؛ هدف نگهداری، سفارشی‌سازی و بسته‌بندی Chromium با رابط‌ها، سیاست‌ها و سرویس‌های اختصاصی AHM است.

## وضعیت واقعی
- کد C++20 موجود، قرارداد اولیهٔ میزبان موتور و سیاست URL است، نه موتور رندر.
- پوشهٔ `engine/chromium/` نسخهٔ دقیق Chromium را pin می‌کند. Linux و Windows اکنون هدف بومی `ahm_chromium_bootstrap` را می‌سازند؛ Android هنوز Content Shell APK می‌سازد.
- Content Shell فقط اثبات اولیهٔ ساخت و اجرای Blink/V8/Chromium است؛ هنوز مرورگر نهایی AHM یا embedder اختصاصی محصول نیست.
- دسکتاپ فعلی همچنان از Electron و Chromium همراه آن استفاده می‌کند.
- Android فعلی همچنان از Android System WebView استفاده می‌کند تا زمانی که APK مبتنی بر Chromium بومی ساخته و روی دستگاه آزموده شود.

## اجزای معماری
- **Chromium / Blink / V8:** موتور وب و رندر صفحات.
- **C++20:** میزبان بومی، چرخهٔ عمر موتور، تب‌ها، شبکه و APIهای سیستم‌عامل.
- **C:** رابط ABI محدود در بخش‌های لازم.
- **Go:** سرویس‌های برنامه مانند تنظیمات، پروفایل، تشخیص سلامت و به‌روزرسانی؛ Go موتور رندر نیست.
- **Kotlin:** چرخهٔ عمر Android و اتصال JNI.
- **HTML/CSS/JavaScript:** رابط کاربری مرورگر.

## شروع ساخت Chromium
راهنمای دقیق، نسخهٔ pin شده و اسکریپت‌ها در [engine/chromium/README.md](chromium/README.md) هستند.

از ریشهٔ مخزن:
```bash
bash engine/chromium/sync.sh
bash engine/chromium/build-linux.sh
```

برای Android روی میزبان Linux:
```bash
bash engine/chromium/build-android.sh
```

برای Windows با PowerShell:
```powershell
.\engine\chromium\build-windows.ps1
```

سورس Chromium بسیار بزرگ است و بیرون مخزن AHM در cache توسعه نگهداری می‌شود. برای build کامل، فضای دیسک، RAM و ابزارهای رسمی Chromium لازم است. CI رایگان معمولی برای build کامل Chromium مناسب نیست.

## گام‌های بعدی
1. اجرای واقعی buildهای Content Shell روی ماشین‌های Linux، Windows و Android.
2. جایگزینی ShellMainDelegate در bootstrap با AHMContentMainDelegate و AHMContentBrowserClient اختصاصی.
3. ایجاد WebContents و BrowserContext اختصاصی و اتصال UI، تب‌ها، پروفایل‌ها، دانلود، مجوزها و ذخیره‌سازی.
4. جایگزینی WebView سیستم در Android با build بومی Chromium.
5. فعال‌سازی و آزمون sandbox، Site Isolation، TLS و به‌روزرسانی‌های امنیتی.
6. آزمون سازگاری وب، عملکرد، مصرف حافظه و پایداری پیش از انتشار.

## پیش‌نیاز کاربران در برابر ابزار توسعه
کاربر نهایی نباید Go، Node.js، JDK، Android SDK، CMake یا کامپایلر نصب کند. این ابزارها فقط در محیط توسعه و CI هستند. نصب‌کنندهٔ نهایی باید runtimeهای لازم را همراه داشته باشد؛ درایور GPU و سرویس‌های پایه همچنان از سیستم‌عامل تأمین می‌شوند.

## معیار پذیرش
تا وقتی Chromium، embedder بومی، سرویس‌ها و بسته‌های هر سه پلتفرم واقعاً ساخته و آزموده نشده‌اند، AHM Engine مستقل «آماده» محسوب نمی‌شود.
