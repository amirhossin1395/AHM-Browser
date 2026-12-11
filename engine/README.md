# AHM Engine — Engineering Status

AHM Engine is the planned browser-engine layer for AHM Browser. This directory currently contains the portable C++20 core contract and URL policy tests; it is **not yet a complete rendering engine**.

## Engine strategy

- **Windows:** move from the current Electron shell toward a Chromium-based native host. CEF is the first integration candidate because it exposes Chromium/Blink/V8 through a multi-process embedding API. This is still a Chromium-based runtime, not an AHM-maintained Chromium fork.
- **Android:** the current app uses Android System WebView. A future independent engine requires a Chromium Android source build and a maintained integration layer; simply wrapping WebView does not qualify as an independent engine.
- **Long-term AHM Engine:** maintain a documented Chromium fork, branded integration layer, security-update cadence, reproducible build pipeline, and cross-platform conformance tests.

## Core modules planned

1. Runtime and process lifecycle
2. Renderer integration (Blink / Chromium)
3. JavaScript runtime (V8 through Chromium)
4. Network service, TLS, proxy and cache policy
5. GPU compositing and media pipeline
6. Storage partitions, cookies and permissions
7. Browser session and tab lifecycle
8. Download, history, bookmark and password services
9. Safe browsing, sandbox and site isolation
10. DevTools, diagnostics, crash reporting and update delivery

## Build the portable core

Requirements: CMake 3.20+ and a C++20 compiler.

    cmake -S . -B build
    cmake --build build --config Release
    ctest --test-dir build --output-on-failure

The core currently validates navigation schemes and defines backend-neutral interfaces. No Chromium/CEF binaries are bundled yet.
