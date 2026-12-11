# AHM Browser ULTRA 1.0.0

<p align="center"><strong>One browser. Three platforms. One version.</strong><br>Windows 10/11 · Linux · Android</p>

**زبان / Language:** فارسی | [English](#english)

---

# فارسی

## نسخه اول واحد

**AHM Browser ULTRA 1.0.0** خط محصول واحد AHM برای ویندوز، لینوکس و اندروید است. شماره نسخه در همه خروجی‌ها یکسان نگه داشته می‌شود و Google موتور جست‌وجوی پیش‌فرض است.

> **شفافیت وضعیت:** شماره 1.0.0 در تنظیمات پروژه تثبیت شده است؛ این به معنی تکمیل همه امکانات پیشرفته یا انتشار پایدار نهایی نیست. این مخزن هنوز از Chromium/Electron در دسکتاپ و Android System WebView در اندروید استفاده می‌کند و موتور مستقل Chromium با برند AHM ندارد.

## پلتفرم‌ها و خروجی‌ها

- **Windows 10/11 x64:** نصب‌کننده EXE با NSIS.
- **Linux x64:** AppImage، DEB و RPM؛ رابط دسکتاپ مشترک با ویندوز.
- **Android:** برنامه Kotlin و APK.

## قابلیت‌های پیاده‌سازی‌شده در پایه فعلی

- Google به‌عنوان موتور پیش‌فرض جست‌وجو در دسکتاپ و اندروید.
- موتورهای Google، Bing، Yahoo، DuckDuckGo، Wikipedia و GitHub و افزودن موتور سفارشی در نسخه دسکتاپ.
- رابط دسکتاپ HTML/CSS و پوسته Electron/Chromium.
- زبان‌های رابط دسکتاپ: فارسی، انگلیسی، عربی، چینی ساده‌شده، فرانسوی و روسی؛ RTL برای فارسی و عربی.
- سیاست HTTPS-first برای نشانی‌های دستی و رد خطاهای گواهی SSL.
- پایه امنیتی Electron: context isolation، sandbox و محدودسازی IPC؛ افزونه‌های دسکتاپ در حد APIهای پشتیبانی‌شده Electron.
- برنامه Android با Kotlin و WebView سیستم؛ رد گواهی SSL نامعتبر، مسدودسازی محتوای ترکیبی، فایل محلی و مجوزهای وب به‌صورت پیش‌فرض.
- هسته پایه C/C++ و بررسی یکسان بودن شماره نسخه با Python.
- ساخت خودکار Windows، Linux و Android با GitHub Actions.

## امکانات پیشرفته در دامنه توسعه

تب‌های واقعی و گروه‌بندی، دانلود منیجر کامل، نشانک‌ها و تاریخچه، حالت خصوصی جداشده، مدیریت رمز امن، ضدردیابی و مسدودکننده تبلیغات، افزونه‌های کامل Manifest V3، همگام‌سازی اختیاری، واردکردن داده مرورگرها، PDF و Reader Mode، ترجمه، تصویر در تصویر، DevTools کامل، پروفایل‌های چندگانه، کنترل‌های پیشرفته کوکی و مجوزها، و موتور مستقل AHM مبتنی بر Chromium.

موارد این فهرست تا زمانی که کد و آزمون مربوطه اضافه نشده، قابلیت آماده محسوب نمی‌شوند.

## معماری و زبان‌ها

| زبان | کاربرد |
|---|---|
| C | API سطح پایین هسته |
| C++20 | هسته و سیاست‌های مرور |
| Python 3 | اعتبارسنجی نسخه و ابزارهای ساخت/آزمون |
| HTML | ساختار رابط دسکتاپ |
| CSS | طراحی و چیدمان رابط |
| Kotlin | برنامه Android |

## ساخت محلی

### Windows
```powershell
cd desktop
npm install
npm start
npm run dist:win
```

### Linux
```bash
cd desktop
npm install
npm start
npm run dist:linux
```

### Android
پیش‌نیاز: JDK 17، Android SDK 35 و Gradle 8.9+.
```bash
cd android
gradle :app:assembleDebug
```

### C/C++ core
```bash
cmake -S engine -B engine/build
cmake --build engine/build --config Release
ctest --test-dir engine/build -C Release --output-on-failure
```

### Version consistency
```bash
python tools/check_version.py
```

## امنیت

این پروژه ادعای امنیت مطلق یا ممیزی مستقل ندارد. TLS و گواهی‌ها توسط Chromium یا Android WebView بررسی می‌شوند؛ این بررسی به‌تنهایی قابل اعتماد بودن یا بی‌خطر بودن یک وب‌سایت را تضمین نمی‌کند. پیش از استفاده برای اطلاعات حساس، بازبینی امنیتی مستقل لازم است.

## مجوز

کد پروژه تحت Apache License 2.0 است. مجوز وابستگی‌های شخص ثالث جداگانه اعمال می‌شود.

---

<a id="english"></a>
# English

## One unified first edition

**AHM Browser ULTRA 1.0.0** is the single AHM product line for Windows, Linux and Android. All build targets share the same version number. Google is the default search engine.

> **Status transparency:** 1.0.0 is now the unified project version in build metadata. This does not mean every advanced browser feature is complete or that a stable public release has been published. Desktop currently uses Electron with Chromium; Android currently uses Android System WebView. There is no independent AHM Chromium fork yet.

## Platforms

- **Windows 10/11 x64:** NSIS EXE installer.
- **Linux x64:** AppImage, DEB and RPM, sharing the desktop interface with Windows.
- **Android:** Kotlin application and APK.

## Implemented foundation

- Google default search on desktop and Android.
- Desktop search providers: Google, Bing, Yahoo, DuckDuckGo, Wikipedia and GitHub, plus custom providers.
- HTML/CSS desktop interface hosted by Electron/Chromium.
- Desktop UI localization: Persian, English, Arabic, Simplified Chinese, French and Russian; RTL for Persian and Arabic.
- HTTPS-first for manually entered addresses and rejection of certificate errors.
- Electron security baseline: context isolation, sandboxing and restricted IPC; extension support is limited to APIs implemented by Electron.
- Kotlin Android application using the system WebView, rejecting SSL errors and blocking mixed content, local file access and web permissions by default.
- C/C++ engine foundation and Python version-consistency check.
- GitHub Actions builds for Windows, Linux and Android.

## Advanced feature scope

Full tab management and tab groups, download manager, bookmarks and history, isolated private profiles, secure password manager, tracking protection and ad blocking, full Manifest V3 extension compatibility, optional sync, browser data import, PDF and reader mode, translation, picture-in-picture, full DevTools, multiple profiles, advanced cookie and permission controls, and an independent AHM Chromium-based engine.

Items above are not shipped features until their implementation and tests are present.

## Languages

| Language | Role |
|---|---|
| C | low-level engine API |
| C++20 | engine core and navigation policies |
| Python 3 | version validation and build/test tooling |
| HTML | desktop UI structure |
| CSS | desktop UI design |
| Kotlin | Android application |

## Local builds

Windows: `cd desktop && npm install && npm run dist:win`

Linux: `cd desktop && npm install && npm run dist:linux`

Android (JDK 17, SDK 35, Gradle 8.9+): `cd android && gradle :app:assembleDebug`

C/C++: `cmake -S engine -B engine/build && cmake --build engine/build --config Release && ctest --test-dir engine/build -C Release --output-on-failure`

Version check: `python tools/check_version.py`

## Security

No claim of absolute security or independent audit is made. TLS and certificates are checked by Chromium or Android System WebView; that alone does not establish that a website is trustworthy or malware-free. Independent security review is required before sensitive use.

## License

The project code is licensed under Apache License 2.0. Third-party dependencies retain their own licenses.
