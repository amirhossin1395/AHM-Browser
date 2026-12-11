# Architecture

## Windows
The desktop target uses Electron. Electron provides a Chromium-based rendering runtime and a Node.js main process. The renderer is isolated from Node.js and communicates through a narrow preload bridge.

This is not a custom Chromium fork. A future AHM Engine requires a separate Chromium source/build effort, maintenance plan, security update process, and platform integration.

## Android
The Android target currently uses Android System WebView. Rendering behavior and engine updates are provided by the WebView implementation installed on the device. This is not a separately maintained Chromium fork.

## Security boundaries
- Electron renderer: context isolation enabled; Node integration disabled.
- Android JavaScript is enabled for web compatibility. Production hardening, Safe Browsing, downloads, permissions, and file-access policies need further review.
- Never store credentials or signing keys in source code.

## Planned modules
Browser UI, tabs/sessions, storage, downloads, permissions, privacy controls, migration, and platform adapters should remain separate modules.
