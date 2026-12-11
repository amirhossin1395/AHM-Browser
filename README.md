# AHM Browser

<p align="center"><strong>An open-source browser project for Windows and Android.</strong></p>

<p align="center">
  <img alt="Platforms" src="https://img.shields.io/badge/platform-Windows%2010%2F11%20%7C%20Android-1677ff">
  <img alt="License" src="https://img.shields.io/badge/license-Apache--2.0-blue">
  <img alt="Status" src="https://img.shields.io/badge/status-early%20development-orange">
</p>

AHM Browser focuses on a clean interface, practical browsing tools, and transparent privacy controls. The repository is developed in public. Features are added incrementally and are not considered complete until implemented and tested.

> **Status:** early development, not a finished browser. Windows currently uses Electron's Chromium runtime. Android currently uses Android System WebView. Neither platform contains a custom AHM Chromium fork.

## Targets
- Windows 10/11 (64-bit): installer (.exe)
- Android: debug APK for development/testing

## Current implementation
- [x] Public repository and Apache License 2.0
- [x] Initial platform shells and automated build workflow definitions
- [ ] Persistent bookmarks, history, downloads, profiles, and private sessions
- [ ] Privacy dashboard and optional content blocking
- [ ] Browser data import/migration
- [ ] Custom Chromium engine research

See docs/FEATURES.md, docs/ARCHITECTURE.md, and docs/ROADMAP.md.

## Build locally

### Windows
Requirements: Node.js 20+ and npm.
    cd desktop
    npm install
    npm start

Create installer: npm run dist
Output: desktop/dist/

### Android
Requirements: JDK 17, Android SDK API 35, and Gradle 8.9+.
    cd android
    gradle :app:assembleDebug

Output: android/app/build/outputs/apk/debug/app-debug.apk

## Automated builds
GitHub Actions runs on pushes to main, pull requests, and manual dispatch. Successful jobs upload Windows installer and Android APK artifacts. Open the Actions tab to inspect status and download artifacts.

## AI shortcuts
The product plan uses links to AI services rather than embedding third-party AI APIs. The starter app does not require provider API keys.

## Privacy and security
- Never commit passwords, tokens, signing keys, or personal browsing data.
- Report security issues privately; see SECURITY.md.
- Privacy protections will be described as available only after implementation and testing.

## Contributing
Read CONTRIBUTING.md before opening a pull request. Contributions are distributed under Apache License 2.0.

## License
Licensed under Apache License 2.0. Third-party components retain their own licenses.
