# AHM Chromium native bootstrap

این هدف اولین executable بومی AHM بر پایهٔ Chromium Content است.

## وضعیت دقیق

- `ahm_chromium_bootstrap` از `ContentMain` واقعی Chromium استفاده می‌کند.
- از `AHMContentMainDelegate` استفاده می‌کند که فعلاً از `ShellMainDelegate` ارث می‌برد و `AHMContentBrowserClient` را می‌سازد.
- `AHMContentBrowserClient` در این مرحله BrowserClient نمونهٔ Content Shell را گسترش می‌دهد و شناسهٔ AHM را به User-Agent سازگار با Chromium اضافه می‌کند.
- چرخهٔ عمر پنجره و BrowserContext هنوز از Content Shell به ارث می‌رسد؛ این کد هنوز BrowserMainParts و مدیریت تب اختصاصی AHM ندارد.
- این هنوز Embedder اختصاصی AHM نیست؛ رابط پنجره و مدیریت صفحات در این مرحله متعلق به Content Shell است.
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
.\engine\chromium\build-windows.ps1
```

خروجی Linux: `out/AHM-Linux/ahm_chromium_bootstrap`

خروجی Windows: `out/AHM-Windows/ahm_chromium_bootstrap.exe`

## مرحلهٔ بعد

1. حذف وابستگی به ShellMainDelegate و پیاده‌سازی lifecycle مستقل AHM.
2. جایگزینی BrowserMainParts و BrowserContext نمونه با پیاده‌سازی اختصاصی AHM.
3. ایجاد BrowserContext و WebContents واقعی برای هر تب.
4. اتصال سطح نمایش native، ورودی، دسترس‌پذیری و UI.
5. افزودن آزمون navigation، shutdown، sandbox و Site Isolation.
