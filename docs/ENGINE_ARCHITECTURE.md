<!-- © 2026 AHM Browser -->

# AHM Engine — Architecture / معماری موتور AHM

## 1. Product goal / هدف محصول

AHM Engine is the planned browser runtime for AHM Browser. The goal is a secure, standards-compatible, multi-process browser engine with a separately maintained AHM integration layer. The current repository does not yet contain a complete rendering engine.

موتور AHM بخش اجرایی مرورگر است. هدف، ساخت یک موتور چندپردازشی، امن و سازگار با استانداردهای وب همراه با لایه اختصاصی AHM است. مخزن فعلی هنوز موتور کامل رندر صفحات را در خود ندارد.

## 2. Engineering decision / تصمیم مهندسی

### Windows
- Current app: Electron + its bundled Chromium runtime.
- Transitional native integration candidate: CEF, which embeds Chromium through a multi-process API.
- Long-term target: a maintained Chromium fork with AHM patches, reproducible builds, and a security-update process.

### Android
- Current app: Android System WebView.
- Long-term target: Chromium Android integration built and maintained from Chromium source.
- A WebView wrapper must not be marketed as an independent AHM engine.

### فارسی
- نسخه فعلی ویندوز از Chromium همراه Electron استفاده می‌کند.
- برای گذار به میزبان بومی ویندوز، CEF گزینه بررسی اولیه است؛ اما CEF خودش موتور مستقل AHM نیست و همچنان بر Chromium تکیه دارد.
- نسخه فعلی اندروید از Android System WebView استفاده می‌کند. موتور مستقل اندروید به ساخت و نگهداری Chromium از سورس نیاز دارد.

## 3. Engine layers / لایه‌های موتور

| Layer | Responsibility | وضعیت |
|---|---|---|
| AHM Browser UI | Tabs, address bar, settings, panels | بخشی اولیه |
| Engine Host API | Common lifecycle/session/navigation contract | اسکلت C++ اولیه |
| Renderer | Blink, layout, paint, accessibility | هنوز متصل نشده |
| JavaScript | V8 integration | هنوز متصل نشده |
| Network | HTTP(S), TLS, proxy, cache, request policy | هنوز متصل نشده |
| GPU & media | Compositing, WebGL, video/audio | هنوز متصل نشده |
| Storage | Cookies, cache, IndexedDB, partitions | هنوز متصل نشده |
| Security | Sandbox, site isolation, permissions, Safe Browsing | هنوز پیاده‌سازی نشده |
| Browser services | Downloads, bookmarks, history, passwords | در نقشه راه |

## 4. Security requirements / الزامات امنیتی

- Use Chromium's supported multi-process model; do not put untrusted page JavaScript in the privileged browser UI process.
- Keep renderer processes sandboxed and isolate sites according to the selected Chromium architecture.
- Enforce HTTPS-first policy where practical, certificate validation, secure cookie defaults, and explicit permission prompts.
- Block dangerous schemes from untrusted navigation contexts; the starter core currently accepts only HTTP and HTTPS.
- Store secrets with operating-system protected storage; never store passwords in plaintext.
- Provide clear controls for site data, permissions, downloads, and private-session data.
- Establish a rapid Chromium security-update and release process before public stable releases.

## 5. Performance and reliability / کارایی و پایداری

- Multi-process isolation, GPU acceleration, bounded caches, crash recovery, and resource limits.
- Benchmark cold start, navigation, memory per tab, CPU, GPU, and battery on representative hardware.
- Test Windows 10/11 and Android API/device combinations.
- Run web-platform compatibility tests and regression tests before release.

## 6. Roadmap / نقشه راه

1. Complete and test the portable C++ engine contract and URL policy.
2. Select and pin a Chromium/CEF version for the Windows native prototype.
3. Build a minimal native browser host and verify multi-process renderer isolation.
4. Implement session, storage, downloads, permissions, and privacy services.
5. Define the Android Chromium integration and build infrastructure.
6. Establish automated security updates, compatibility tests, and reproducible release builds.
7. Only then evaluate whether maintaining a long-lived Chromium fork is sustainable.

## 7. Honest status / وضعیت شفاف

The current engine directory is a C++20 foundation and test suite, not a browser renderer. It does not render HTML, execute website JavaScript, or implement a network stack. These capabilities must come from a real Chromium-based backend and be integrated and tested before the engine can be called operational.


## Desktop platform parity / Linux
The Electron desktop shell is shared between Windows and Linux. Linux packaging targets AppImage, DEB and RPM. Both desktop platforms share the extension-folder workflow, TLS certificate rejection handling, custom search engine configuration and six UI languages. Linux is a distribution target for the current Chromium/Electron runtime, not a separate AHM rendering engine.
