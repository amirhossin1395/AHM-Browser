# AHM Chromium native embedder

این بخش پیاده‌سازی بومی AHM روی Chromium Content است. وضعیت فعلی را با دقت از محصول نهایی جدا نگه می‌داریم.

## پیاده‌سازی‌های ثبت‌شده

- `ahm_chromium_bootstrap` از `ContentMain` واقعی Chromium استفاده می‌کند.
- `AHMContentMainDelegate` و `AHMContentBrowserClient` فعلی هنوز از Content Shell ارث می‌برند.
- `WebContentsTabs` یک `content::WebContents` مستقل برای هر تب ایجاد می‌کند، تب‌ها را به شناسهٔ پروفایل نسبت می‌دهد، ناوبری HTTP(S) را انجام می‌دهد و تب‌های یک پروفایل را می‌بندد.
- `AHMProfileContext` قرارداد پایهٔ `content::BrowserContext` را پیاده می‌کند: پروفایل دائمی از مسیر مستقل استفاده می‌کند و حالت خصوصی از مسیر موقت یکتا بهره می‌برد.
- سرویس‌های اختیاری مجوز، اعلان، دانلود، Guest و sync هنوز delegate اختصاصی ندارند و در حال حاضر nullptr برمی‌گردانند؛ قابلیت‌های وابسته به آن‌ها فعال نیستند.
- `ProfileManager` مالک BrowserContextهاست، از استفادهٔ هم‌زمان چند پروفایل دائمی از یک مسیر جلوگیری می‌کند، تب‌ها را به پروفایل وصل می‌کند و پیش از تخریب context، تب‌ها و StoragePartitionها را می‌بندد.
- کلاس‌های جدید هنوز به revision قفل‌شدهٔ Chromium کامپایل و اجرا نشده‌اند؛ بنابراین وضعیت آن‌ها «کد اضافه‌شده، تأییدنشده» است.

## مرزهای فعلی

- رابط دسکتاپ فعلی با Electron و Chromium داخلی Electron اجرا می‌شود؛ پنل‌ها و تب‌های آن از `webview` و session partitionهای Electron استفاده می‌کنند. این اتصال به معنی استفاده از `ahm_chromium_bootstrap` نیست.

- `ProfileManager` یک factory می‌گیرد؛ ساخت و ثبت آن هنوز از `BrowserMainParts` اختصاصی فراخوانی نمی‌شود.
- پنجرهٔ بومی، View embedding و اتصال کنترل‌های رابط AHM به WebContents هنوز پیاده‌سازی نشده است.
- `AHMContentMainDelegate` و چرخهٔ عمر اصلی هنوز از Content Shell می‌آیند.
- هدف GN همچنان `testonly = true` است و برای انتشار محصول نیست.
- هیچ‌کدام از تنظیمات build، sandbox را خاموش نمی‌کنند یا بررسی TLS را دور نمی‌زنند.

## Build

از ریشهٔ مخزن:
```bash
bash engine/chromium/sync.sh
bash engine/chromium/build-linux.sh
```

Windows (PowerShell، خود اسکریپت دریافت و sync را انجام می‌دهد):
```powershell
.\\engine\\chromium\\build-windows.ps1
```

خروجی Linux: `out/AHM-Linux/ahm_chromium_bootstrap`

خروجی Windows: `out/AHM-Windows/ahm_chromium_bootstrap.exe`

## کارهای باقی‌مانده

1. ساخت BrowserMainParts و ContentBrowserClient مستقل AHM و ایجاد ProfileManager از چرخهٔ عمر واقعی مرورگر.
2. تست ساخت و runtime روی revision قفل‌شده؛ تست جداسازی cookie/cache/storage بین پروفایل‌ها و پاک‌سازی کامل private profile.
3. اتصال WebContents به پنجره و سطح نمایش بومی.
4. اتصال تب‌ها، نوار نشانی، دکمه‌های عقب/جلو/بارگذاری و رویدادهای ناوبری به رابط AHM.
5. delegateهای واقعی permission، download، SSL state، zoom و سایر سرویس‌های موردنیاز.
6. افزودن آزمون sandbox، Site Isolation، GPU و shutdown روی هر پلتفرم.
