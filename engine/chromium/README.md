# AHM Chromium Engine bootstrap

This directory defines the reproducible source checkout and first native build of the AHM Chromium engine.

## What this milestone delivers

- An exact upstream Chromium source revision, not a floating main branch.
- A depot_tools-based checkout that also syncs Chromium's DEPS dependencies.
- Native Chromium Content Shell builds for Linux, Windows and Android ARM64.
- No dependency on the Android System WebView for the Android engine artifact.

**Important:** Content Shell is Chromium's minimal test embedder. It proves that AHM can build and run Chromium's Blink/V8/network stack on a platform, but it is not yet the finished AHM browser UI or a custom production embedder. The next milestone is replacing Content Shell with the AHM C++ browser embedder and connecting tabs, profiles, downloads, permissions and the existing UI.

## Pinned upstream source

The revision is stored in CHROMIUM_REVISION. It is pinned to the upstream Chromium commit:

fb832d5a090e4307aac549755fa9f870733fadab

Upstream: https://chromium.googlesource.com/chromium/src/

Do not update this pin casually. Chromium revisions, DEPS and build tooling must move together. Every update requires a source sync, all target builds, browser tests and security review. The Chromium project uses depot_tools, GN and Ninja/Siso; do not use a shallow git clone of the Chromium source tree.

## Workspace

By default, the source checkout is stored outside this repository:
- Linux: ~/.cache/ahm-chromium
- Windows: %LOCALAPPDATA%\AHM\chromium

Override with AHM_CHROMIUM_WORKDIR. The source tree is very large and must not be committed to AHM-Browser.

## Requirements

A full Chromium build is resource-intensive. Expect tens of gigabytes of free disk space, substantial RAM, and a long initial build. GitHub-hosted free runners are not a suitable place to compile every Chromium target from scratch. Use a dedicated Linux/Windows build machine or a properly sized self-hosted runner.

- Linux: follow Chromium's official Linux build prerequisites and install build dependencies before running the build script.
- Windows: Visual Studio 2022 with the C++ desktop workload and Windows SDK, plus Chromium's Windows build prerequisites.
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

Android (on Linux):

```bash
bash engine/chromium/build-android.sh
```

Windows (PowerShell):

```powershell
.\engine\chromium\build-windows.ps1
```

Build outputs:
- Linux: out/AHM-Linux/content_shell
- Windows: out/AHM-Windows/content_shell.exe
- Android: out/AHM-Android/apks/ContentShell.apk

The scripts intentionally stop on errors and verify that the checked-out Chromium HEAD matches the pinned revision.

## Security and release policy

- Never ship a build with Chromium sandbox disabled.
- Never ignore TLS certificate errors.
- Keep the Chromium revision and all DEPS dependencies pinned.
- Track upstream security fixes and roll the pin promptly after validation.
- Generate SBOMs and publish checksums plus signed release manifests before public distribution.
- Content Shell is a development proof, not a stable consumer browser. Do not label its APK/EXE as a production AHM Browser release.
