# Android release readiness: کافه‌بازار و مایکت

Copyright © 2026 AHM

Status: release checklist. This document does not mean the current Android app is approved by either store.

## Current repository baseline

The Android project currently contains a Kotlin Activity using Android System WebView. It is not yet the native Chromium embedder. The app module has a basic Gradle configuration and a launcher activity. A release candidate must not be described as a completed Chromium-based AHM Browser until the native embedder is integrated and tested.

## Store-readiness gates

### Product and policy
- Publish a public privacy policy that accurately lists network requests, account data, sync categories, retention, deletion and third-party services. The current Persian draft is `docs/PRIVACY_POLICY_FA.md` and must be reviewed against the final released build before publication.
- Provide terms of use, support contact and a clear app description in Persian.
- Declare the app's age/content rating accurately.
- Explain every permission and remove permissions that are not essential.
- Provide reviewers with a working demo account if account features are enabled. Never publish a real user's credentials.
- Ensure all web content, logos, fonts and third-party assets are licensed for distribution.
- Provide account deletion and cloud-data deletion flows where accounts and cloud data exist.
- Disclose analytics, crash reporting and advertising accurately. Do not add trackers without a documented privacy purpose.

### Android build
- Keep compileSdk and targetSdk aligned with the current Android requirements and test behavior changes on the target API.
- Build a signed release APK for direct testing and the store-supported upload format requested by each marketplace.
- Use a unique, stable applicationId. Do not change it after the first public release.
- Keep the release signing key offline/backed up securely. Never commit keystore files or passwords.
- Increment versionCode on every upload.
- Enable R8/resource shrinking only after validating release behavior and keep required native libraries.
- Verify 64-bit ARM support for native Chromium builds and test ABI packaging.
- Verify no debug flags, test endpoints, verbose logs, development menus or debug signing keys remain in release artifacts.

### Browser-specific validation
- Verify safe TLS behavior and rejection of invalid certificates.
- Verify downloads, file chooser, external intents, back navigation, orientation, keyboard, accessibility and lifecycle behavior.
- Verify JavaScript permissions, camera/microphone/geolocation prompts and third-party cookie policy are explicit.
- Test private mode storage separation and cleanup after force-stop, crash and process recreation.
- Test Safe Browsing, tracker protection and URL handling without claiming perfect blocking.
- Test memory pressure, low-storage behavior, battery use, crash recovery and long browsing sessions.
- Test on real devices across supported Android versions, screen sizes and OEM variants.

### Store submission package
- Release artifact signed with the permanent release key.
- App icon, screenshots, feature graphic if requested, Persian and English descriptions.
- Privacy policy URL, support URL and contact email.
- Accurate data-safety/privacy declarations and content rating.
- Reviewer instructions and demo account if sign-in is required.
- Release notes, version code/name and SHA-256 checksum.
- Third-party notices and open-source license bundle.

## Current blockers before submission

- The Android app still uses Android System WebView rather than the pinned native Chromium build.
- The Android app now has a native account screen and Android Keystore-backed session storage. The new username/password and account-management Worker routes are in the repository but have not yet been deployed to the live API, so end-to-end account acceptance testing remains blocked.
- End-to-end encrypted sync and real multi-device validation are not complete.
- The current Gradle setup and release signing pipeline require CI/device verification.
- Store acceptance cannot be guaranteed by code alone; each marketplace makes the final review decision.

## Submission rule

Do not upload a development APK as a production release. First complete the gates above, run a release build, inspect the merged manifest and permissions, test the signed artifact on physical devices, and have the store owner submit it through their own developer account.
