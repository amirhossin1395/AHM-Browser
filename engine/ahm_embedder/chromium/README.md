# AHM Chromium native bootstrap

این هدف اولین executable بومی AHM بر پایهٔ Chromium Content است.

## وضعیت دقیق

- `ahm_chromium_bootstrap` از `ContentMain` واقعی Chromium استفاده می‌کند.
- برای این مرحله، `ShellMainDelegate` و BrowserClient مربوط به Content Shell را reuse می‌کند تا راه‌اندازی چندفرایندی Chromium، Blink و V8 در build واقعی بررسی شود.
- این هنوز Embedder اختصاصی AHM نیست؛ رابط پنجره و مدیریت صفحات در این مرحله متعلق به Content Shell است.
- این target با `testonly = true` ساخته می‌شود و برای انتشار محصول نیست.
- هیچ‌کدام از تنظیمات build، sandbox را خاموش نمی‌کنند یا بررسی TLS را دور نمی‌زنند.

## Build

از ریشهٔ مخزن:
```bash
bash engine/chromium/sync.sh
bash engine/chromium/build-linux.sh
```

Windows:
```powershell
.\engine\chromium\sync.sh
.\engine\chromium\build-windows.ps1
```

خروجی Linux: `out/AHM-Linux/ahm_chromium_bootstrap`

خروجی Windows: `out/AHM-Windows/ahm_chromium_bootstrap.exe`

## مرحلهٔ بعد

1. جایگزینی ShellMainDelegate با AHMContentMainDelegate.
2. پیاده‌سازی AHMContentBrowserClient و BrowserMainParts.
3. ایجاد BrowserContext و WebContents واقعی برای هر تب.
4. اتصال سطح نمایش native، ورودی، دسترس‌پذیری و UI.
5. افزودن آزمون navigation، shutdown، sandbox و Site Isolation.
