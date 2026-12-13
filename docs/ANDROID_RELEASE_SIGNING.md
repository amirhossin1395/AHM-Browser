# امضای نسخهٔ انتشار AHM Browser برای Android

این راهنما برای تولید APK و Android App Bundle امضاشده در GitHub Actions است. کلید خصوصی انتشار هرگز نباید در Git، Issue، Pull Request یا گفتگو قرار بگیرد.

## رازهای لازم در GitHub

در مخزن به مسیر **Settings → Secrets and variables → Actions → New repository secret** بروید و این چهار Secret را اضافه کنید:

| نام Secret | مقدار |
|---|---|
| `AHM_RELEASE_KEYSTORE_BASE64` | محتوای فایل keystore به‌شکل Base64 |
| `AHM_RELEASE_STORE_PASSWORD` | رمز keystore |
| `AHM_RELEASE_KEY_ALIAS` | نام alias کلید |
| `AHM_RELEASE_KEY_PASSWORD` | رمز کلید |

فایل keystore و رمزهایش را فقط در اختیار مالک مورد اعتماد پروژه نگه دارید. اگر حساب GitHub تحت نظارت والد یا سرپرست است، از او برای مدیریت امن کلید انتشار کمک بگیرید. هیچ‌یک از این مقادیر را در چت ارسال نکنید.

### تبدیل keystore به Base64

روی رایانهٔ امنی که فایل keystore در آن نگهداری می‌شود:

- Linux/macOS: `base64 -w 0 ahm-release.jks`
- Windows PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("ahm-release.jks"))`

خروجی فقط باید مستقیماً در Secret با نام `AHM_RELEASE_KEYSTORE_BASE64` قرار گیرد، نه در فایل مخزن یا پیام عمومی.

## اجرای ساخت امضاشده

1. شاخهٔ تغییرات را باز کنید و به **Actions → AHM Android signed release build** بروید.
2. روی **Run workflow** بزنید.
3. پس از موفقیت job، artifact با نام `ahm-browser-android-signed-release` شامل APK و AAB خواهد بود.
4. در log مرحلهٔ **Verify APK signature and certificate** باید تأیید امضای APK دیده شود.

Workflow در حال حاضر فقط artifact تولید می‌کند و چیزی را در فروشگاه منتشر نمی‌کند.

## نکات امنیتی و انتشار

- کلید انتشار را پشتیبان‌گیری امن و آفلاین کنید. از دست‌دادن کلید می‌تواند به‌روزرسانی نسخهٔ منتشرشده را مختل کند.
- برای تمام نسخه‌های بعدی از همان کلید انتشار استفاده کنید.
- APK خروجی باید روی دستگاه‌های واقعی و نسخه‌های پشتیبانی‌شدهٔ Android آزمایش شود.
- امضای موفق به‌تنهایی به معنی تأیید فروشگاه، ممیزی امنیتی یا آماده‌بودن کامل محصول نیست.
- اگر کلید یا رمزها افشا شدند، انتشار را متوقف و برنامهٔ پاسخ‌گویی به رخداد کلید را اجرا کنید.
