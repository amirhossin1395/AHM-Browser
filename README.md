<div align="center">
  <img src="assets/brand/ahm-browser-logo.jpg" width="180" alt="لوگوی رسمی AHM Browser">
  <h1>AHM Browser</h1>
  <p><strong>یک مرورگر، سه پلتفرم، یک نسخهٔ واحد</strong></p>
  <p>Windows 10/11 · Linux · Android</p>
  <p><a href="#فارسی">فارسی</a> · <a href="#english">English</a></p>
</div>

---

## فارسی

**AHM Browser** پروژهٔ مرورگر اختصاصی AHM است. نام رسمی محصول فقط **AHM Browser** است؛ «ULTRA» بخشی از نام محصول نیست.

> **وضعیت فعلی را درست بخوانید:** نسخهٔ مخزن روی 1.0.0 تنظیم شده و پوسته‌های اولیهٔ سه پلتفرم، جست‌وجو، زبان‌ها و پایهٔ امنیتی در حال توسعه‌اند. این شماره نسخه به‌تنهایی به معنی آماده بودن یک مرورگر کامل و پایدار نیست. خروجی نصب‌شدنی فقط زمانی انتشار محسوب می‌شود که ساخت CI موفق و فایل آن در بخش Releases یا Actions موجود باشد.

### شروع سریع

- [راهنمای شروع و ساخت](docs/START_HERE_FA.md)
- [فهرست قابلیت‌ها و وضعیت واقعی آن‌ها](docs/FEATURES.md)
- [پشتیبانی پلتفرم‌ها](docs/PLATFORM_SUPPORT.md)
- [معماری نرم‌افزار](docs/ARCHITECTURE.md)
- [نقشهٔ راه](docs/ROADMAP.md)
- [امنیت و گزارش آسیب‌پذیری](SECURITY.md)
- [مشارکت در پروژه](CONTRIBUTING.md)
- [تغییرات نسخه‌ها](CHANGELOG.md)

### پلتفرم‌ها

| پلتفرم | خروجی هدف | فناوری پوسته |
|---|---|---|
| Windows 10/11 x64 | نصب‌کننده EXE | Electron + Chromium |
| Linux x64 | AppImage / DEB / RPM | Electron + Chromium |
| Android | APK | Kotlin + Android System WebView |

### قابلیت‌های موجود در پایهٔ فعلی

- Google موتور جست‌وجوی پیش‌فرض است.
- در دسکتاپ: Google، Bing، Yahoo، DuckDuckGo، Wikipedia و GitHub؛ همچنین امکان تعریف موتور سفارشی HTTPS.
- رابط دسکتاپ با HTML و CSS؛ زبان‌های فارسی، انگلیسی، عربی، چینی ساده‌شده، فرانسوی و روسی.
- راست‌چین برای فارسی و عربی.
- بررسی گواهی TLS توسط Chromium یا Android System WebView و رد خطاهای گواهی در مسیرهای پیاده‌سازی‌شده.
- محدودسازی مجوزهای وب و دسترسی فایل در تنظیمات پایه.
- نصب دستی پوشهٔ افزونهٔ Manifest V3 در دسکتاپ؛ سازگاری APIها کامل نیست.
- هستهٔ آزمایشی C/C++ و آزمون خودکار؛ ابزار کنترل نسخه با Python.

### زبان‌های استفاده‌شده

| زبان | نقش |
|---|---|
| C | رابط سطح پایین هسته |
| C++20 | هسته و سیاست‌های پایهٔ ناوبری |
| Python 3 | ابزار کنترل نسخه و ابزارهای توسعه |
| HTML | ساختار رابط دسکتاپ |
| CSS | ظاهر و چیدمان رابط |
| Kotlin | برنامهٔ Android |

### هدف‌های حرفه‌ای پروژه

مدیریت کامل تب‌ها و گروه‌ها، نشانک‌ها و تاریخچه، دانلود منیجر امن، حالت خصوصی با جداسازی واقعی داده‌ها، پروفایل‌های مستقل، کنترل مجوز هر سایت، ضدردیابی و فیلتر محتوا با کنترل روشن کاربر، مدیریت رمز با ذخیره‌سازی امن سیستم‌عامل، همگام‌سازی اختیاری و رمزگذاری‌شده، واردکردن/خروجی‌گرفتن داده‌ها، نمایشگر PDF، Reader Mode، ترجمه، تصویر در تصویر، افزونه‌های سازگارتر با Manifest V3، و در مسیر بلندمدت موتور AHM مبتنی بر Chromium.

**این موارد هدف توسعه‌اند، نه ادعای قابلیت آماده.** وضعیت دقیق هر مورد در [فهرست قابلیت‌ها](docs/FEATURES.md) مشخص شده است.

### ساخت محلی

- Windows: از پوشهٔ `desktop` دستورهای `npm install` و سپس `npm run dist:win` را اجرا کنید.
- Linux: از پوشهٔ `desktop` دستورهای `npm install` و سپس `npm run dist:linux` را اجرا کنید.
- Android: از پوشهٔ `android` با JDK 17، Android SDK 35 و Gradle 8.9 دستور `gradle :app:assembleDebug` را اجرا کنید.
- هسته: `cmake -S engine -B engine/build` سپس build و ctest.
- بررسی یکسان بودن نسخه: `python tools/check_version.py`.

جزئیات کامل و مسیر فایل APK را در [راهنمای ساخت](docs/START_HERE_FA.md) ببینید.

### مشارکت و گزارش مشکل

برای گزارش اشکال، پیشنهاد قابلیت یا مشارکت کد از بخش Issues مخزن استفاده کنید. پیش از ارسال، راهنمای [CONTRIBUTING](CONTRIBUTING.md) را بخوانید. اطلاعات خصوصی، رمزها و کلیدهای امضا را هرگز در Issue قرار ندهید.

### مجوز

کد پروژه تحت Apache License 2.0 منتشر می‌شود. مجوز کتابخانه‌ها و اجزای شخص ثالث تابع مجوز خودشان است.

---

## English

**AHM Browser** is AHM's cross-platform browser project. The official product name is **AHM Browser**; “ULTRA” is not part of the product name.

### Project status

The repository is versioned as 1.0.0 and contains early platform shells, search configuration, localization and security foundations. A version number does not mean that a complete, stable browser has shipped. Installers are releases only after successful CI builds and publication as downloadable artifacts.

### Targets

- Windows 10/11 x64 — EXE installer; Electron + Chromium.
- Linux x64 — AppImage, DEB and RPM; Electron + Chromium.
- Android — APK; Kotlin + Android System WebView.

### Current foundation

Google is the default search provider. Desktop includes Google, Bing, Yahoo, DuckDuckGo, Wikipedia, GitHub and custom HTTPS search templates. Desktop UI localization includes Persian, English, Arabic, Simplified Chinese, French and Russian. TLS certificate validation is performed by the underlying Chromium or Android WebView runtime; certificate errors are rejected in the implemented paths. Unpacked Manifest V3 extension loading is limited to the desktop runtime and does not provide full Chrome API compatibility.

C, C++20, Python 3, HTML, CSS and Kotlin are used across the native core, tooling and platform shells.

See the linked documentation above for build instructions, platform limitations, security notes and the feature roadmap. Planned features are not represented as shipped functionality.

Licensed under Apache License 2.0; third-party components retain their own licenses.
