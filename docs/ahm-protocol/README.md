# AHM Protocol v1

**Status:** experimental specification and parser prototype. This is not an Internet transport protocol and does not replace HTTP or HTTPS.

## Purpose

AHM Protocol is the browser's reserved internal URI scheme: `ahm://`. It provides stable, readable addresses for browser-owned pages and privileged UI surfaces. Ordinary websites continue to use `https://` and `http://`.

Examples:

- `ahm://home`
- `ahm://search`
- `ahm://settings`
- `ahm://settings/privacy`
- `ahm://settings/security`
- `ahm://history`
- `ahm://downloads`
- `ahm://bookmarks`
- `ahm://extensions`
- `ahm://passwords`
- `ahm://vault`
- `ahm://shield`
- `ahm://linkguard`
- `ahm://diagnostics`
- `ahm://about`

## v1 security model

1. **Local-only:** a URI resolves to a browser-owned page. It never performs DNS, HTTP, or arbitrary network requests.
2. **Allowlist:** scheme, page host, and path must match an explicit route registry.
3. **No ambient file access:** `file://` is not an alias and cannot be reached through this scheme.
4. **No open redirects:** v1 rejects query strings, fragments, credentials, and ports.
5. **No path traversal:** encoded or literal traversal and backslash paths are rejected.
6. **Least privilege:** internal pages receive only the capabilities they need. The renderer must not receive general filesystem, process, or secret-store access.
7. **Web isolation:** navigation from an internal page to a website is a normal navigation and must pass the browser's standard navigation, TLS, download, and permission policies.
8. **External invocation:** operating-system registration of `ahm://` must show a confirmation for external launch requests and must never silently execute commands.

## Implementation boundary

The Go parser in `internal/ahmprotocol` validates and maps URIs to route identifiers. It does not render pages or grant privileges. The native Chromium Embedder must later register the scheme using Chromium's supported scheme APIs and bind it to a local, browser-controlled data source. Never implement this by forwarding arbitrary URI strings to a shell, filesystem path, or remote server.

## Planned integration

- Native Content API: register the scheme before network service initialization.
- Browser UI: map route identifiers to AHM-owned pages.
- Desktop and Android: register the OS-level scheme only when the native host is ready.
- Tests: parser unit tests, navigation policy tests, origin/isolation tests, and platform launch tests.

## Versioning

The v1 route registry is intentionally small. New routes or capabilities require a documented security review and tests. Future versions may define signed AHM packages or device-to-device services, but those are separate protocols and must not be implied by this local navigation scheme.
