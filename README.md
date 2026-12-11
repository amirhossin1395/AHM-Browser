<div align="center">
  <img src="assets/brand/ahm-browser-logo.jpg" width="180" alt="لوگوی AHM Browser">
  <h1>AHM Browser</h1>
  <p><strong>مرورگر AHM برای ویندوز، لینوکس و اندروید</strong></p>
  <p>Windows 10/11 · Linux · Android APK</p>
  <p>برنامه‌نویس: امیرحسین حاجی مرادخانی</p>
  <p>© 2026 AHM Browser</p>
  <p><a href="#راهنمای-فارسی">فارسی</a> · <a href="#english-user-guide">English</a></p>
</div>

---

# راهنمای فارسی

## AHM Browser چیست؟
AHM Browser یک مرورگر چندسکویی با رابط اختصاصی AHM و موتور وب مبتنی بر Chromium است. هدف پروژه، نگهداری یک شاخهٔ اختصاصی از Chromium با نام فنی **AHM Engine** است؛ یعنی موتور نمایش صفحات از خانوادهٔ Chromium، Blink و V8 خواهد بود، نه یک موتور HTML دست‌ساز و نه صرفاً یک پوستهٔ WebView.

**نام رسمی محصول AHM Browser است. تنها ویرایش محصول، نسخهٔ جهانی 1.00 ULTRA خواهد بود؛ ULTRA عنوان این نسخه است، نه محصولی جداگانه.**

## دریافت و نصب
برای دریافت نسخه‌های منتشرشده، وارد صفحهٔ [Releases](https://github.com/amirhossin1395/AHM-Browser/releases) شوید. اگر هنوز نسخه‌ای منتشر نشده باشد، فایل نصب نهایی در دسترس نیست؛ فایل‌های آزمایشی Actions را با نسخهٔ پایدار اشتباه نگیرید.

| دستگاه | فایل مورد انتظار | روش استفاده |
|---|---|---|
| Windows 10/11، 64 بیتی | نصب‌کنندهٔ EXE | دانلود و اجرای نصب‌کننده |
| Linux، 64 بیتی | AppImage یا DEB یا RPM | انتخاب بستهٔ مناسب توزیع لینوکس |
| Android | APK | دانلود و نصب APK |

**برای کاربران نهایی قرار نیست Node.js، Go، CMake، کامپایلر یا Android SDK نصب شود.** این‌ها ابزارهای ساخت نسخه برای توسعه‌دهندگان هستند. بستهٔ نهایی باید runtimeهای لازم برنامه و اجزای موتور را همراه خود داشته باشد. کتابخانه‌ها و قابلیت‌هایی که خود سیستم‌عامل فراهم می‌کند، مانند درایور گرافیک و بعضی سرویس‌های سیستمی، همچنان تابع دستگاه خواهند بود.

## قابلیت‌ها
- رابط اختصاصی AHM با پشتیبانی هدف‌گذاری‌شده از فارسی، انگلیسی، عربی، چینی ساده‌شده، فرانسوی و روسی.
- Google به‌عنوان موتور جست‌وجوی پیش‌فرض؛ به‌همراه Bing، Yahoo، DuckDuckGo، Wikipedia، GitHub و امکان افزودن موتور سفارشی.
- موتور وب مبتنی بر Chromium با هدف یکسان‌سازی هستهٔ مرورگر در هر سه پلتفرم.
- سرویس Go محلی در نسخهٔ دسکتاپ برای مدیریت پایهٔ نشانک‌ها، تاریخچه و تنظیمات؛ اتصال Android هنوز در دست توسعه است.
- طراحی محلی‌محور؛ استفادهٔ پایه بدون حساب اجباری AHM.
- میانبر مستقیم به وب‌سایت سرویس‌های هوش مصنوعی؛ بدون نیاز به واردکردن کلید API در مرورگر.

اعلان حق‌نشر و تفکیک اجزای شخص ثالث در فایل [NOTICE](NOTICE) ثبت شده است.

## وضعیت شفاف پروژه
مخزن شامل پوسته‌های اولیه و پایهٔ فنی است. **فورک مستقل Chromium، موتور یکپارچهٔ سه‌پلتفرمی و همهٔ قابلیت‌های حرفه‌ای هنوز کامل و منتشر نشده‌اند.** جدول وضعیت در [قابلیت‌ها](docs/FEATURES.md) مشخص می‌کند چه چیزی موجود، محدود یا در حال برنامه‌ریزی است. نام‌گذاری AHM Engine به معنی آماده بودن موتور مستقل نیست.

## نسخهٔ واحد جهانی 1.00 ULTRA

پروژه فقط یک ویرایش محصول دارد: **AHM Browser 1.00 ULTRA** برای Windows 10/11، Linux و Android. تفاوت نسخه‌های پلتفرمی فقط در بسته‌بندی و محدودیت‌های سیستم‌عامل است؛ قابلیت‌های اصلی، طراحی، سیاست امنیتی و هویت محصول باید یکپارچه بمانند. فهرست کامل الزامات و معیارهای انتشار در [سند نسخهٔ 1.00 ULTRA](docs/VERSION_1.00_ULTRA.md) آمده است.

## مرکز توسعه‌دهنده و پروتکل AHM
مرکز توسعه‌دهنده در نسخهٔ فعلی اطلاعات runtime را نشان می‌دهد و ابزارهای عیب‌یابی را در اختیار کاربر قرار می‌دهد. AHM Protocol فعلاً پیش‌نویس فنی است و ترافیک عمومی وب همچنان با HTTPS/TLS استاندارد انجام می‌شود.

## بررسی امنیت فایل‌ها
AHM InstallGuard در دسکتاپ هش SHA-256 دانلودها را ثبت و برای فایل‌های اجرایی هشدار می‌دهد؛ این قابلیت هنوز جایگزین ضدویروس و بررسی امضای دیجیتال نیست.

## پروکسی اختصاصی
نسخهٔ واحد AHM Browser هدف‌گذاری می‌کند که امکان استفاده از پروکسی سیستم، اتصال مستقیم و پروکسی سفارشی HTTP/HTTPS/SOCKS4/SOCKS5 همراه با میزبان، پورت و استثناها را فراهم کند. احراز هویت و امکانات پروکسی در هر سیستم‌عامل تابع API همان پلتفرم است؛ جزئیات و وضعیت در سند نسخهٔ جهانی ثبت می‌شود.

## قابلیت‌های حرفه‌ای در نقشهٔ توسعه
مشخصات فنی ضدردیابی، دفاع چندلایه، C/C++، Go و SHA-256 در [سند AHM Engine](docs/ENGINE_SECURITY_AND_FEATURES.md) آمده است.
مدیریت تب و گروه تب، نشانک و تاریخچه، دانلود منیجر، حالت خصوصی با جداسازی واقعی داده‌ها، پروفایل‌های مستقل، کنترل مجوز هر سایت، ضدردیابی قابل تنظیم، مدیریت رمز با ذخیره‌سازی امن سیستم‌عامل، همگام‌سازی اختیاری و رمزگذاری‌شده، نمایشگر PDF، Reader Mode، ترجمه، تصویر در تصویر، ابزار توسعه و به‌روزرسانی امن.

این فهرست، برنامهٔ توسعه است و نباید با قابلیت آماده اشتباه گرفته شود.

## حریم خصوصی و امنیت
- خطای گواهی TLS نباید نادیده گرفته شود.
- مجوزهای دوربین، میکروفون، مکان و اعلان باید با انتخاب کاربر مدیریت شوند.
- داده‌های مرورگر به‌صورت پیش‌فرض روی دستگاه نگهداری می‌شوند.
- همگام‌سازی ابری، در صورت عرضه، اختیاری و رمزگذاری‌شده خواهد بود.
- هیچ‌گاه رمز، کوکی یا کلید خصوصی خود را در گزارش خطا منتشر نکنید.

## راهنما و پشتیبانی
- [مشخصات نسخهٔ جهانی 1.00 ULTRA](docs/VERSION_1.00_ULTRA.md)
- [وضعیت قابلیت‌ها](docs/FEATURES.md)
- [قابلیت‌های اختصاصی AHM](docs/EXCLUSIVE_FEATURES.md)
- [مشخصات امنیت و قابلیت‌های AHM Engine](docs/ENGINE_SECURITY_AND_FEATURES.md)
- [هستهٔ Go و سرویس‌های محلی](docs/GO_CORE.md)
- [پلتفرم‌های پشتیبانی‌شده](docs/PLATFORM_SUPPORT.md)
- [امنیت و گزارش آسیب‌پذیری](SECURITY.md)
- [گزارش مشکل یا پیشنهاد قابلیت](https://github.com/amirhossin1395/AHM-Browser/issues)
- [مشاهدهٔ ساخت‌های خودکار](https://github.com/amirhossin1395/AHM-Browser/actions)

---

# English user guide

## What is AHM Browser?
AHM Browser is AHM's cross-platform browser for Windows, Linux and Android. It has an AHM-designed interface and a Chromium-based web engine. The project aims to maintain its own Chromium branch, technically named **AHM Engine**. Its web-rendering foundation is intended to come from the Chromium family—Chromium, Blink and V8—not from a hand-written HTML engine or a simple WebView wrapper.

**The official product name is AHM Browser only.** “ULTRA” is not part of the name.

## Download and installation
For published versions, visit [Releases](https://github.com/amirhossin1395/AHM-Browser/releases). If no release has been published yet, a final installer is not available. Do not mistake experimental Actions artifacts for a stable release.

| Device | Expected package | How to use it |
|---|---|---|
| Windows 10/11, 64-bit | EXE installer | Download and run the installer |
| Linux, 64-bit | AppImage, DEB or RPM | Choose the package that matches your Linux distribution |
| Android | APK | Download and install the APK |

**End users are not expected to install Node.js, Go, CMake, a compiler or the Android SDK.** Those are build tools for developers. The final application packages are intended to include the runtimes and engine components required by the app. Operating-system facilities such as graphics drivers and certain system services will still depend on the device.

## Features
- An AHM-designed interface, with planned support for Persian, English, Arabic, Simplified Chinese, French and Russian.
- Google as the default search provider, plus Bing, Yahoo, DuckDuckGo, Wikipedia, GitHub and custom search providers.
- A Chromium-based web engine, with the goal of using the same browser-engine foundation on all three platforms.
- A local Go service in the desktop build for basic bookmarks, history and settings; Android integration is still in development.
- A local-first design; basic use will not require an AHM account.
- Direct shortcuts to AI service websites; no browser API key is required.

## Project status
This repository contains the early platform shells and engineering foundations. **The independent Chromium fork, the unified three-platform engine and all advanced browser features are not yet complete or released.** The [feature status](docs/FEATURES.md) document identifies what is available, limited or planned. The AHM Engine name does not mean that the independent engine is already ready.

## Professional features on the roadmap
Tab and tab-group management, bookmarks and history, a download manager, private browsing with real data isolation, separate profiles, per-site permission controls, configurable tracking protection, password management using secure operating-system storage, optional encrypted sync, a PDF viewer, Reader Mode, translation, picture-in-picture, developer tools and secure updates.

This is a development roadmap, not a claim that these features are already available.

## Privacy and security
- TLS certificate errors must never be ignored.
- Camera, microphone, location and notification permissions should remain under user control.
- Browser data is intended to remain on the device by default.
- Cloud sync, if released, will be optional and encrypted.
- Never publish passwords, cookies or private keys in bug reports.

## Help and support
- [Feature status](docs/FEATURES.md)
- [AHM exclusive feature vision](docs/EXCLUSIVE_FEATURES.md)
- [AHM Engine security and feature requirements](docs/ENGINE_SECURITY_AND_FEATURES.md)
- [Go core and local services](docs/GO_CORE.md)
- [Supported platforms](docs/PLATFORM_SUPPORT.md)
- [Security and vulnerability reporting](SECURITY.md)
- [Report a problem or request a feature](https://github.com/amirhossin1395/AHM-Browser/issues)
- [View automated builds](https://github.com/amirhossin1395/AHM-Browser/actions)

## AHM Weather © 2026
در صفحهٔ آغازین دسکتاپ و ابزارهای Android، شهر به‌صورت تقریبی از IP پیشنهاد می‌شود؛ کاربر می‌تواند شهر را تغییر دهد و آب‌وهوای فعلی آن را ببیند. برای تشخیص IP از سرویس بیرونی استفاده می‌شود و آن سرویس IP اتصال را دریافت می‌کند. مختصات GPS دریافت نمی‌شود. اطلاعات هواشناسی و مکان‌یابی شهر از Open-Meteo دریافت می‌شود.

## ابزارهای داخلی AHM
در پنل **آزمایشگاه ابزارهای AHM**، نسخه دسکتاپ شامل QR Code Studio با خروجی PNG، آزمون زمان پاسخ HTTP/HTTPS و DNS Lookup است. Android نیز ابزار ساخت و ذخیره QR، آزمون زمان پاسخ HTTP/HTTPS و بررسی DNS سیستم را دارد. آزمون تأخیر، ICMP ping نیست و زمان پاسخ درخواست HTTP HEAD را گزارش می‌کند.

