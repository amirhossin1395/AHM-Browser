# AHM Engine — Architecture / معماری موتور AHM

## 1. هدف محصول
AHM Engine موتور وب چندپردازشی مبتنی بر Chromium است که با لایهٔ بومی و سیاست‌های اختصاصی AHM نگهداری می‌شود. هدف، بازنویسی Blink یا V8 نیست.

## 2. وضعیت پلتفرم‌ها
- **Windows:** پوستهٔ فعلی Electron + Chromium همراه آن است. مسیر جدید، ساخت native Chromium و سپس embedder اختصاصی AHM با C++ است.
- **Linux:** پوستهٔ فعلی Electron است و بسته‌بندی AppImage/DEB/RPM دارد. مسیر جدید، ساخت native Chromium و embedder اختصاصی است.
- **Android:** نسخهٔ فعلی از Android System WebView استفاده می‌کند. مسیر جدید، ساخت بومی Chromium APK است تا موتور به WebView نصب‌شده روی دستگاه وابسته نباشد.

## 3. مرحلهٔ فعلی Chromium
در `engine/chromium/` یک commit دقیق از سورس رسمی Chromium pin شده است. اسکریپت‌های depot_tools سورس و DEPS را همگام می‌کنند و Content Shell را برای Linux، Windows و Android ARM64 می‌سازند.

Content Shell یک embedder حداقلی و آزمایشی است. ساخت آن اثبات می‌کند که سورس Chromium برای هدف موردنظر کامپایل شده، اما مرورگر نهایی AHM نیست. برای محصول نهایی باید یک embedder بومی با Content API ساخته شود و lifecycle، tab/session، storage، permissions، downloads و UI را مدیریت کند.

## 4. لایه‌های موتور

| لایه | مسئولیت | وضعیت |
|---|---|---|
| رابط AHM | تب‌ها، نوار نشانی، تنظیمات و پنل‌ها | پایهٔ اولیه |
| Engine Host API | چرخهٔ عمر، نشست و ناوبری مشترک | قرارداد C++ اولیه |
| Chromium Content | چندپردازشی، شبکه و هماهنگی صفحات | سورس pin شده؛ build هدف هنوز نیازمند اجراست |
| Blink | HTML، CSS، layout، paint و دسترس‌پذیری | از Chromium |
| V8 | اجرای JavaScript | از Chromium |
| GPU و رسانه | compositor، WebGL و صدا/تصویر | از Chromium؛ نیازمند آزمون هدف |
| Storage | کوکی، cache، IndexedDB و partition | از Chromium؛ سیاست AHM هنوز باید متصل شود |
| امنیت | sandbox، Site Isolation، TLS و مجوزها | باید در embedder و buildها فعال و آزموده شود |
| سرویس‌های مرورگر | دانلود، نشانک، تاریخچه و رمزها | در حال توسعه |

## 5. ابزار ساخت
Chromium با depot_tools، GN و Ninja/Siso ساخته می‌شود. دریافت سورس باید با اسکریپت‌های `engine/chromium/` انجام شود، نه git clone ساده. build کامل به فضای ذخیره‌سازی، RAM و زمان زیاد نیاز دارد و مناسب runner رایگان معمولی نیست.

راهنمای ساخت و نسخهٔ pin شده: [engine/chromium/README.md](../engine/chromium/README.md)

## 6. امنیت و پذیرش
- renderer و فرایندهای غیرقابل اعتماد باید sandbox باشند.
- Site Isolation و TLS validation باید در build نهایی آزموده شوند.
- هیچ build انتشار نباید با خاموش‌کردن sandbox ساخته شود.
- نسخهٔ Chromium و تاریخ وصلهٔ امنیتی در هر انتشار ثبت شود.
- آزمون سازگاری وب، crash، حافظه، CPU/GPU و مصرف باتری انجام شود.
- تا پیش از build واقعی و آزمون روی هر پلتفرم، هیچ نسخه‌ای «موتور مستقل آماده» نامیده نشود.
