# AHM Chromium Engine bootstrap

This directory contains the pinned Chromium checkout scripts and the current development-only bootstrap targets.

## Exact scope of the current targets

| Platform | Current output | What it proves | What it does not prove |
|---|---|---|---|
| Linux | `ahm_chromium_bootstrap` | GN/Ninja can attempt the AHM overlay target against the pinned source | It is not a standalone AHM browser; the target is test-only and still depends on Content Shell |
| Windows | `ahm_chromium_bootstrap.exe` | Same transitional bootstrap target on Windows | It is not a production browser or a completed native UI |
| Android ARM64 | `ContentShell.apk` | Upstream Chromium Content Shell can be used as an Android smoke-test target | It is not an AHM APK, has no AHM Android embedder/JNI integration, and is not the Android product |

**Do not publish or describe any of these outputs as a finished AHM Browser release.** The Android script explicitly builds upstream `content_shell_apk`; the AHM Android embedder target does not exist yet.

## Pinned upstream source

The revision is stored in `CHROMIUM_REVISION`:

```
fb832d5a090e4307aac549755fa9f870733fadab
```

Upstream: https://chromium.googlesource.com/chromium/src/

Do not update this pin casually. Chromium revisions, DEPS and build tooling must move together. Every update requires a source sync, all target builds, browser tests and security review. Chromium uses depot_tools, GN and Ninja/Siso; do not use a shallow clone of the Chromium source tree.

## Workspace

By default, the source checkout is stored outside this repository:
- Linux: `~/.cache/ahm-chromium`
- Windows: `%LOCALAPPDATA%\AHM\chromium`

Override with `AHM_CHROMIUM_WORKDIR`. The source tree is very large and must not be committed to AHM-Browser.

## Requirements

A full Chromium build is resource-intensive. Expect tens of gigabytes of free disk space, substantial RAM, and a long initial build. GitHub-hosted free runners are not a suitable place to compile every Chromium target from scratch. Use a dedicated Linux/Windows build machine or a properly sized self-hosted runner.

- Linux: follow Chromium's official Linux build prerequisites.
- Windows: Visual Studio 2022 with the C++ desktop workload and Windows SDK, plus Chromium's Windows prerequisites.
- Android: Linux host, Android SDK/NDK components installed through Chromium's own setup, and ARM64 target support.

Official guides:
- Linux: https://chromium.googlesource.com/chromium/src/+/main/docs/linux/build_instructions.md
- Windows: https://chromium.googlesource.com/chromium/src/+/main/docs/windows_build_instructions.md
- Android: https://chromium.googlesource.com/chromium/src/+/main/docs/android_build_instructions.md

## Build

Run from the repository root:

```bash
bash engine/chromium/sync.sh
bash engine/chromium/build-linux.sh
```

Android smoke test (Linux host):

```bash
bash engine/chromium/build-android.sh
```

Windows (PowerShell):

```powershell
.\engine\chromium\build-windows.ps1
```

Expected outputs:
- Linux: `out/AHM-Linux/ahm_chromium_bootstrap`
- Windows: `out/AHM-Windows/ahm_chromium_bootstrap.exe`
- Android smoke test only: `out/AHM-Android/apks/ContentShell.apk`

The scripts verify that the checked-out Chromium HEAD matches the pinned revision. The Linux and Windows bootstrap target remains `testonly = true` and uses Content Shell; it has not yet been validated by a full Chromium build in CI.

## What remains before a product embedder exists

1. Replace `ShellMainDelegate` with AHM-owned `content::ContentMainDelegate` implementation and create AHM-owned browser, renderer, GPU and utility clients where required.
2. Implement the browser startup lifecycle and `BrowserMainParts` integration for the pinned Chromium revision.
3. Define real GN targets without `content/shell` dependencies and remove the temporary `testonly` status only after those targets are independently buildable.
4. Implement native window/view hosting, WebContents ownership, profile/BrowserContext and StoragePartition lifecycle.
5. Implement permission, download, SSL state, zoom, find and external-protocol delegates.
6. Implement Android Java/Kotlin lifecycle, JNI, native library loading and process model. Only then replace System WebView in the Android app.
7. Run real GN/Ninja builds and browser/runtime tests on Linux, Windows and Android ARM64.

## Security and release policy

- Never ship a build with Chromium sandbox disabled.
- Never ignore TLS certificate errors.
- Keep the Chromium revision and all DEPS dependencies pinned.
- Track upstream security fixes and roll the pin only after validation.
- Generate SBOMs and publish checksums plus signed release manifests before public distribution.
- Content Shell and the current bootstrap are development proofs, not stable consumer browser releases.
