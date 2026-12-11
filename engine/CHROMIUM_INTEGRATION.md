<!-- © 2026 AHM Browser -->

# Chromium integration gate — AHM Browser 1.00 ULTRA

این سند معیار فنی ورود موتور واقعی Chromium به محصول است؛ وجود این سند به معنی اتصال Chromium نیست.

## تصمیم معماری

- منبع رندر و JavaScript باید Chromium upstream شامل Blink و V8 باشد.
- لایهٔ میزبان AHM با C++ پیاده‌سازی می‌شود و UI فقط از API محدود و اعتبارسنجی‌شده با آن ارتباط می‌گیرد.
- کد صفحهٔ وب هرگز نباید به APIهای ممتاز UI یا فایل‌های محلی دسترسی مستقیم داشته باشد.
- Android باید از build بومی Chromium Android استفاده کند؛ Android System WebView فقط راه‌حل موقت فعلی است.
- Windows و Linux باید runtime Chromium را همراه بستهٔ محصول داشته باشند. Electron فعلی تا زمان جایگزینی، میزبان موقت Chromium است و نباید با fork مستقل AHM اشتباه گرفته شود.

## اجزای لازم برای ادغام واقعی

| جزء | الزام پذیرش |
|---|---|
| Chromium source | نسخهٔ upstream دقیق و ثابت، همراه ثبت commit و فهرست وصله‌های AHM |
| URL parsing | استفاده از `GURL` خود Chromium در مسیر واقعی navigation؛ pre-filter فعلی C++ فقط دفاع اولیه است |
| Browser process | مالک چرخهٔ عمر، تب‌ها، پروفایل‌ها و مجوزها |
| Renderer process | فرایند جداگانه و sandbox شده برای محتوای غیرقابل اعتماد |
| Network service | TLS اعتبارسنجی‌شده، proxy، cache، download و سیاست درخواست |
| Storage | جداسازی داده‌ها بر اساس پروفایل و حالت خصوصی |
| Android host | اتصال JNI/Kotlin به Chromium Android و مدیریت lifecycle/crash |
| Linux/Windows host | بسته‌بندی runtime، sandbox و کتابخانه‌های موردنیاز |
| Update pipeline | دریافت وصله‌های امنیتی upstream، build تکرارپذیر و امضای بسته‌ها |

## ساخت و نگهداری Chromium

1. یک نسخهٔ stable پشتیبانی‌شدهٔ Chromium انتخاب و commit دقیق آن در فایل lock ثبت شود؛ انتخاب نسخه بدون بررسی سازگاری و وضعیت امنیتی ممنوع است.
2. دریافت سورس با `depot_tools` و `gclient` و ساخت با `gn` و `autoninja` انجام شود.
3. build جداگانه برای Windows، Linux و Android در runnerهای متناسب اجرا شود.
4. تغییرات AHM به patchهای کوچک و قابل بازبینی تقسیم شوند؛ تغییر مستقیم گسترده در Blink/V8 تا وقتی API میزبان پاسخ‌گوست، انجام نشود.
5. هر به‌روزرسانی Chromium باید آزمون‌های امنیتی، سازگاری وب و smoke test هر سه پلتفرم را دوباره اجرا کند.
6. خروجی release باید SBOM، نسخهٔ دقیق Chromium، hash و امضای دیجیتال داشته باشد.

## معیارهای پذیرش پیش از نامیدن موتور «Chromium-based AHM Engine»

- صفحهٔ آزمون واقعی HTML/CSS/JavaScript روی هر سه سیستم‌عامل رندر شود.
- پردازش renderer از browser process جدا و sandbox فعال بودن آن در build قابل اثبات باشد.
- آزمون TLS نامعتبر، mixed content، مجوزها، دانلود و تغییر مسیر اجرا شود.
- آزمون Web Platform Tests و مجموعهٔ regression پروژه ثبت شود.
- crash renderer بدون crash کل مرورگر بازیابی شود.
- داده‌های پروفایل و private session جداسازی و پاک‌سازی آن‌ها آزموده شود.
- buildها از commit ثابت و در CI قابل بازتولید باشند.

## وضعیت فعلی

- پوستهٔ Windows/Linux: Electron با Chromium همراه Electron.
- Android: Android System WebView.
- `engine/`: هستهٔ آزمایشی C++20، قرارداد میزبان و pre-filter محافظه‌کار URL؛ فاقد renderer، V8، شبکه و GPU backend.
- بنابراین موتور مستقل AHM Chromium هنوز ساخته نشده و تا عبور از تمام معیارهای بالا نباید آماده یا کامل معرفی شود.
