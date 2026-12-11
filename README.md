# AHM Browser | مرورگر AHM

<p align="center">
  <strong>مرورگر متن‌باز برای Windows 10/11 و Android</strong><br>
  <em>An open-source browser project for Windows 10/11 and Android</em>
</p>

<p align="center">
  <img alt="Platforms" src="https://img.shields.io/badge/platform-Windows%2010%2F11%20%7C%20Android-1677ff">
  <img alt="License" src="https://img.shields.io/badge/license-Apache--2.0-blue">
  <img alt="Status" src="https://img.shields.io/badge/status-early%20development-orange">
</p>

**زبان / Language:** فارسی | [English](#english)

---

# فارسی

## درباره پروژه

**AHM Browser** یک پروژه متن‌باز برای ساخت مرورگری مدرن، امن، سریع و قابل شخصی‌سازی است. هدف، ارائه تجربه‌ای حرفه‌ای با رابط کاربری اختصاصی AHM، کنترل‌های شفاف حریم خصوصی و امکانات پیشرفته مرور وب است.

> **وضعیت فعلی: توسعه اولیه.** این مخزن هنوز مرورگر نهایی یا موتور اختصاصی کامل ندارد. امکاناتی که در بخش «نقشه راه قابلیت‌ها» آمده‌اند، اهداف توسعه هستند و تا زمان پیاده‌سازی و آزمایش نباید آماده فرض شوند.

## پلتفرم‌های هدف

- **Windows 10 و Windows 11 (64-bit):** نسخه دسکتاپ و نصب‌کننده EXE.
- **Android:** برنامه اندروید و APK.

## وضعیت فنی فعلی

| بخش | وضعیت فعلی |
|---|---|
| رابط دسکتاپ ویندوز و لینوکس | پوسته اولیه Electron مشترک |
| موتور رندر ویندوز | Chromium همراه Electron؛ نه فورک اختصاصی AHM |
| رابط اندروید | برنامه اولیه Android |
| موتور رندر اندروید | Android System WebView |
| AHM Engine Core | اسکلت قابل‌ساخت C++20 و آزمون سیاست اولیه URL |
| موتور کامل مستقل AHM | هنوز ساخته و متصل نشده |
| ساخت خودکار | گردش‌کارهای GitHub Actions در حال آزمایش |

## AHM Engine؛ معماری موتور

موتور واقعی مرورگر فقط یک WebView یا نوار آدرس نیست. معماری هدف AHM Engine شامل این لایه‌هاست:

- **Rendering:** موتور Blink برای تجزیه HTML، CSS، چیدمان و نمایش صفحات.
- **JavaScript:** موتور V8 از طریق پشته Chromium.
- **Networking:** درخواست‌های HTTP/HTTPS، TLS، پراکسی، کش و سیاست شبکه.
- **Multi-process:** جداسازی فرایند مرورگر، رندر، GPU و سرویس‌های مرتبط.
- **GPU & Media:** شتاب‌دهی گرافیکی، WebGL، صدا و ویدئو.
- **Storage:** کوکی، Cache، IndexedDB، Storage Partition و مدیریت داده سایت.
- **Security:** Sandbox، Site Isolation، مجوزهای سایت و به‌روزرسانی امنیتی.
- **Browser Services:** تب‌ها، دانلودها، نشانک‌ها، تاریخچه، رمزها و بازیابی نشست.

در ویندوز، CEF گزینه‌ای برای نمونه‌سازی میزبان بومی مبتنی بر Chromium است؛ اما CEF خودش فورک اختصاصی AHM نیست. در اندروید، ساخت موتور مستقل به یکپارچه‌سازی و نگهداری Chromium از سورس نیاز دارد. جزئیات در [معماری موتور AHM](docs/ENGINE_ARCHITECTURE.md) آمده است.

## نقشه راه قابلیت‌ها

این فهرست، برنامه توسعه است؛ نه ادعای آماده‌بودن همه امکانات.

- **مرور و تب‌ها:** تب‌های چندگانه، گروه تب، تب سنجاق‌شده، جابه‌جایی سریع، بازیابی نشست، پنجره‌های جدا و Split View.
- **جست‌وجو:** Google، Bing، Yahoo، DuckDuckGo، Wikipedia و GitHub؛ افزودن موتور دلخواه با الگوی HTTPS شامل `%s` یا `{searchTerms}`.
- **دانلود:** مدیریت دانلود، نوار پیشرفت، توقف/ادامه، صف دانلود و انتخاب مسیر ذخیره.
- **مدیریت محتوا:** نشانک‌ها، پوشه‌بندی، تاریخچه، صفحات ذخیره‌شده و پاک‌سازی داده‌ها.
- **حریم خصوصی:** حالت خصوصی با فضای ذخیره‌سازی جدا، کنترل کوکی‌ها، مجوزهای سایت، پاک‌سازی انتخابی و داشبورد حریم خصوصی.
- **امنیت:** جداسازی سایت‌ها، Sandbox موتور، HTTPS، مدیریت گواهی‌ها و هشدارهای امنیتی.
- **ضدردیابی:** محافظت در برابر ردیاب‌ها و مسدودکننده تبلیغات اختیاری و قابل‌کنترل.
- **رمز و فرم‌ها:** مدیریت رمز با ذخیره‌سازی امن سیستم‌عامل، Autofill و کنترل داده‌های فرم.
- **مطالعه و رسانه:** Reader Mode، ترجمه، نمایش PDF، چاپ، تصویر در تصویر و کنترل رسانه.
- **زبان رابط:** فارسی، انگلیسی، عربی، چینی ساده‌شده، فرانسوی و روسی؛ پشتیبانی راست‌به‌چپ برای فارسی و عربی.
- **شخصی‌سازی:** تم روشن/تیره، رنگ و چیدمان، صفحه شروع، میان‌برها و کلیدهای میانبر.
- **انتقال داده:** واردکردن نشانک‌ها و داده‌های پشتیبانی‌شده از Chrome، Edge، Firefox، Mi Browser، Huawei Browser و Samsung Internet؛ انتقال رمز فقط با رضایت و مسیر امن.
- **افزونه‌ها (ویندوز، مرحله اولیه):** نصب دستی پوشه استخراج‌شده افزونه‌های Manifest V3 بدون فروشگاه؛ مدیریت نصب/حذف و نمایش مجوزها. موتور Electron فقط بخشی از APIهای افزونه‌های Chrome را پشتیبانی می‌کند؛ فایل `.crx` مستقیماً قابل نصب نیست. اندروید تا زمان جایگزینی WebView با موتور Chromium مستقل، افزونه ندارد.
- **ابزار توسعه:** DevTools، گزارش خطا، لاگ تشخیصی و ابزارهای آزمایش.
- **هوش مصنوعی:** میان‌بر مستقیم به وب‌سایت ChatGPT، Gemini، Claude و Copilot؛ بدون اتصال API یا نیاز به کلید API ارائه‌دهنده.
- **همگام‌سازی و پشتیبان‌گیری:** اولویت با ذخیره محلی، خروجی/ورودی پشتیبان و همگام‌سازی اختیاری در آینده؛ بدون حساب اجباری AHM.

## دریافت و ساخت نسخه توسعه

### ویندوز

پیش‌نیاز: Node.js 20 یا جدیدتر و npm.

```powershell
cd desktop
npm install
npm start
```

برای ساخت نصب‌کننده EXE:

```powershell
npm run dist
```

خروجی در پوشه `desktop/dist/` قرار می‌گیرد.

### لینوکس

پیش‌نیاز: Node.js 20+ و npm.

```bash
cd desktop
npm install
npm start
npm run dist:linux
```

خروجی‌های AppImage، DEB و RPM در `desktop/dist/` قرار می‌گیرند. AppImage برای توزیع‌های متعدد لینوکس مناسب است؛ DEB برای Debian/Ubuntu و RPM برای Fedora/RHEL/openSUSE.

### اندروید

پیش‌نیاز: JDK 17، Android SDK API 35 و Gradle 8.9 یا جدیدتر.

```bash
cd android
gradle :app:assembleDebug
```

خروجی APK در مسیر `android/app/build/outputs/apk/debug/app-debug.apk` خواهد بود.

### هسته C++ موتور

پیش‌نیاز: CMake 3.20+ و کامپایلر C++20.

```bash
cmake -S engine -B engine/build
cmake --build engine/build --config Release
ctest --test-dir engine/build -C Release --output-on-failure
```

این هسته فعلاً قراردادهای نرم‌افزاری و سیاست اولیه اعتبارسنجی URL را دارد؛ هنوز صفحه وب را رندر نمی‌کند.

## امنیت و افزونه‌ها

- نصب افزونه فقط با انتخاب دستی پوشه و تأیید مجوزهای درخواستی انجام می‌شود.
- برای محتوای وب: `nodeIntegration` خاموش، `contextIsolation` و `sandbox` روشن، پنجره‌های بازشونده مسدود و مجوزهای سایت در این نسخه به‌صورت پیش‌فرض رد می‌شوند.
- در ویندوز ناوبری وب به HTTP/HTTPS محدود شده و در اندروید فقط HTTPS پذیرفته می‌شود؛ دسترسی فایل محلی افزونه‌ها غیرفعال است.
- در اندروید، دسترسی فایل/محتوا و کوکی شخص ثالث بسته است، محتوای ترکیبی مسدود می‌شود و خطای گواهی SSL هرگز نادیده گرفته نمی‌شود.
- این‌ها لایه‌های اولیه‌اند و به معنی امنیت اثبات‌شده یا محافظت کامل در برابر بدافزار نیستند. جزئیات و محدودیت‌ها: [امنیت و افزونه‌ها](docs/SECURITY_AND_EXTENSIONS.md).

## ساخت خودکار

در بخش **Actions** مخزن، گردش‌کارهای ساخت ویندوز، اندروید و آزمون هسته C++ قابل مشاهده‌اند. فقط اجرای موفق CI می‌تواند وجود Artifact قابل دانلود را تأیید کند.

## مشارکت در پروژه

برای مشارکت، ابتدا [راهنمای مشارکت](CONTRIBUTING.md) را بخوانید. پیشنهادها و اشکال‌ها را از طریق Issues ثبت کنید. لطفاً رمز، توکن، کلید امضا یا اطلاعات شخصی را در مخزن عمومی قرار ندهید.

## امنیت

برای گزارش آسیب‌پذیری، [سیاست امنیتی](SECURITY.md) را ببینید. تا پیش از تکمیل بازبینی امنیتی، AHM Browser را برای اطلاعات حساس یا استفاده سازمانی حیاتی در نظر نگیرید.

## مجوز

این پروژه تحت **Apache License 2.0** منتشر می‌شود. وابستگی‌های شخص ثالث مجوزهای خود را دارند و باید جداگانه رعایت شوند. متن مجوز در فایل [LICENSE](LICENSE) قرار دارد.

---

<a id="english"></a>
# English

## About

**AHM Browser** is an open-source project to build a modern, secure, fast, and customizable browser with an AHM-branded interface and transparent privacy controls.

> **Current status: early development.** This repository is not yet a finished browser and does not contain a complete custom AHM rendering engine. Items in the roadmap are planned capabilities, not claims that those features are already implemented.

## Target platforms

- **Windows 10 and Windows 11 (64-bit):** desktop application and EXE installer.
- **Android:** Android application and APK.
- **Linux (64-bit):** desktop build targets AppImage, DEB and RPM; the Linux interface uses the same desktop code, extension manager, search settings and language selector as Windows.

## Current technical status

| Component | Current status |
|---|---|
| Windows desktop UI | Initial Electron shell |
| Windows rendering runtime | Chromium bundled with Electron; not an AHM Chromium fork |
| Android UI | Initial Android application |
| Android rendering runtime | Android System WebView |
| AHM Engine Core | Buildable C++20 foundation and initial URL-policy tests |
| Complete independent AHM engine | Not built or integrated yet |
| Automated builds | GitHub Actions workflows under validation |

## AHM Engine architecture

A browser engine is more than a WebView or an address bar. The target architecture includes:

- **Rendering:** Blink for HTML/CSS parsing, layout, and painting.
- **JavaScript:** V8 through the Chromium stack.
- **Networking:** HTTP/HTTPS, TLS, proxy, cache, and request policies.
- **Multi-process architecture:** isolated browser, renderer, GPU, and service processes.
- **GPU and media:** graphics acceleration, WebGL, audio, and video.
- **Storage:** cookies, cache, IndexedDB, storage partitions, and site data.
- **Security:** sandboxing, site isolation, site permissions, and security updates.
- **Browser services:** tabs, downloads, bookmarks, history, passwords, and session restore.

CEF is a candidate for a native Chromium-based Windows prototype, but CEF itself is not an AHM-owned Chromium fork. An independent Android engine requires Chromium source integration and ongoing maintenance. See [Engine Architecture](docs/ENGINE_ARCHITECTURE.md).

## Feature roadmap

The following is a development plan, not a statement that every feature is currently available.

- **Browsing and tabs:** multiple tabs, tab groups, pinned tabs, quick switching, session restore, separate windows, and split view.
- **Search:** Google, Bing, Yahoo, DuckDuckGo, Wikipedia and GitHub, plus custom HTTPS search templates using `%s` or `{searchTerms}`.
- **Downloads:** download manager, progress, pause/resume, queue, and destination selection.
- **Content organization:** bookmarks, folders, history, saved pages, and data clearing.
- **Privacy:** isolated private sessions, cookie controls, site permissions, selective clearing, and a privacy dashboard.
- **Security:** site isolation, engine sandbox, HTTPS, certificate handling, and security warnings.
- **Anti-tracking:** tracker protection and optional, user-controlled ad blocking.
- **Passwords and forms:** OS-protected password storage, autofill, and form-data controls.
- **Reading and media:** reader mode, translation, PDF viewing, printing, picture-in-picture, and media controls.
- **Interface languages:** Persian, English, Arabic, Simplified Chinese, French and Russian, including RTL layout for Persian and Arabic.
- **Customization:** light/dark themes, colors, layout, start page, shortcuts, and keyboard shortcuts.
- **Data migration:** supported import from Chrome, Edge, Firefox, Mi Browser, Huawei Browser, and Samsung Internet. Password migration requires explicit consent and a secure flow.
- **Extensions (Windows, initial phase):** manual installation of unpacked Manifest V3 extension folders without a store, with install/remove and permission review. Electron supports only a subset of Chrome extension APIs; `.crx` files cannot be loaded directly. Android extension support is deferred until an independent Chromium runtime is integrated.
- **Developer tools:** DevTools, crash reports, diagnostic logs, and testing utilities.
- **AI shortcuts:** direct links to ChatGPT, Gemini, Claude, and Copilot websites; no provider API integration or API keys.
- **Backup and sync:** local-first storage, backup import/export, and optional future sync; no mandatory AHM account.

## Build the development versions

### Windows

Requirements: Node.js 20+ and npm.

```powershell
cd desktop
npm install
npm start
npm run dist
```

The installer is written to `desktop/dist/`.

### Linux

Requirements: Node.js 20+ and npm.

```bash
cd desktop
npm install
npm start
npm run dist:linux
```

AppImage, DEB and RPM packages are written to `desktop/dist/`.

### Android

Requirements: JDK 17, Android SDK API 35, and Gradle 8.9+.

```bash
cd android
gradle :app:assembleDebug
```

APK output: `android/app/build/outputs/apk/debug/app-debug.apk`.

### C++ engine core

Requirements: CMake 3.20+ and a C++20 compiler.

```bash
cmake -S engine -B engine/build
cmake --build engine/build --config Release
ctest --test-dir engine/build -C Release --output-on-failure
```

The current core provides software contracts and initial URL validation only; it does not render web pages.

## Automated builds

Open the repository's **Actions** tab to inspect Windows, Android, and C++ core workflows. A downloadable artifact is available only after its CI job succeeds.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a change. Use Issues to discuss proposals and report bugs. Never commit passwords, tokens, signing keys, or personal data.

## Security

See [SECURITY.md](SECURITY.md) for vulnerability reporting. Until security review is complete, do not rely on AHM Browser for sensitive or mission-critical use.

## License

This project is distributed under the **Apache License 2.0**. Third-party dependencies retain their own licenses, which must be respected separately. See [LICENSE](LICENSE).
