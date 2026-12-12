# AHM Embedder Architecture

## Dependency direction

```text
AHM UI (desktop / Android)
        |
        v
AHM Browser Facade
        |
        v
AHM Native Embedder (C++)
        |
        +--> ContentMainDelegate
        +--> ContentBrowserClient
        +--> BrowserMainParts
        +--> BrowserContext / StoragePartition
        +--> WebContents per tab
        |
        v
Chromium Content
   +--> Blink
   +--> V8
   +--> Network Service
   +--> GPU / compositor
   +--> sandboxed renderer processes
```

## Responsibilities

| Component | Responsibility |
|---|---|
| AHM Browser Facade | Stable product-level API for the UI |
| ContentMainDelegate | Process startup and Chromium initialization |
| ContentBrowserClient | Browser policy hooks and browser-process integration |
| BrowserMainParts | Browser process lifecycle |
| BrowserContext | Profile-level browsing state |
| StoragePartition | Isolated storage and network state |
| WebContents | One navigable web page/tab |
| Platform shell | Native window, input, display and accessibility integration |

## Platform strategy

### Linux
Start with a native host and a minimal window integration. Validate process startup, renderer creation, navigation and shutdown before wiring the full product UI.

### Windows
Use the same browser facade and policy layer, with Windows-specific window/message-loop integration. Keep Windows build configuration separate from Linux-only dependencies.

### Android
Do not wrap Android System WebView and call it a native Chromium engine. Build Chromium's Android target and integrate its supported Java/JNI entry points with the AHM Activity lifecycle. Validate APK packaging, ABI, sandbox/process model, back navigation and lifecycle transitions on physical devices.

## Security invariants

- Renderer processes are untrusted.
- Keep Chromium sandbox enabled in release builds.
- Keep Site Isolation and Chromium process separation intact.
- Never disable certificate validation.
- Permission decisions must be explicit and scoped to origin/profile.
- Do not share profile storage between regular and private contexts.
- Treat renderer-originated strings and IPC payloads as untrusted input.

## Definition of done

The embedder milestone is complete only when the app launches the pinned Chromium revision, creates a real WebContents, renders a test page, handles navigation and shutdown, and passes automated tests on the target OS. A Content Shell build or a compile-only stub is not sufficient.
