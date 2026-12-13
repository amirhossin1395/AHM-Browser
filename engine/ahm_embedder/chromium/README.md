# AHM Chromium native bootstrap

این هدف اولین executable بومی AHM بر پایهٔ Chromium Content است.

## وضعیت دقیق

- `ahm_chromium_bootstrap` از `ContentMain` واقعی Chromium استفاده می‌کند.
- `AHMContentMainDelegate` هنوز از `ShellMainDelegate` ارث می‌برد و `AHMContentBrowserClient` را می‌سازد.
- `AHMContentBrowserClient` هنوز BrowserClient نمونهٔ Content Shell را گسترش می‌دهد.
- کلاس `WebContentsTabs` برای مالکیت مستقل یک `content::WebContents` به‌ازای هر شناسهٔ تب اضافه شده است.
- هر WebContents هنگام ساخت به یک `content::BrowserContext` داده‌شده متصل می‌شود. این کلاس خودش BrowserContext یا پروفایل اختصاصی ایجاد نمی‌کند.
- کد WebContents هنوز در برابر revision قفل‌شدهٔ Chromium کامپایل و اجرا نشده است؛ بنابراین این بخش «کد اضافه‌شده، تأییدنشده» محسوب می‌شود.
- چرخهٔ عمر پنجره و BrowserContext اجرایی هنوز از Content Shell می‌آید؛ این کد هنوز Embedder مستقل محصول نیست.
- این target با `testonly = true` ساخته می‌شود و برای انتشار محصول نیست.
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

1. پیاده‌سازی BrowserContext و ProfileManager اختصاصی AHM، با ذخیره‌سازی مجزا و ترتیب صحیح shutdown.
2. جایگزینی ShellMainDelegate و چرخهٔ عمر Content Shell با BrowserMainParts و BrowserClient مستقل.
3. اتصال WebContents به پنجره و سطح نمایش بومی.
4. اتصال ناوبری، رویدادهای بارگذاری و وضعیت تب به رابط AHM.
5. افزودن تست‌های runtime برای جداسازی پروفایل، کوکی، cache، shutdown، sandbox و Site Isolation.
