# AHM internal protocol security model

Copyright © 2026 AHM

## Purpose

`ahmprotocol://` is a browser-internal navigation namespace for pages owned by AHM Browser. It is not a replacement for HTTP/HTTPS, not a new public Internet transport, and not a mechanism for bypassing TLS.

## Security boundary

Only explicitly registered internal pages may be opened. The protocol handler must map an accepted route to a compiled or packaged AHM UI resource. It must never map user-controlled paths to arbitrary filesystem paths, execute arbitrary scripts, or proxy arbitrary network requests.

Current route allowlist:
- home
- search
- settings and the approved general/privacy/security/appearance subroutes
- history, downloads, bookmarks, extensions
- passwords, vault, shield, linkguard
- diagnostics and about

## Strict parsing requirements

Reject:
- Unknown schemes, hosts and routes.
- User information, ports, query strings and fragments.
- Dot segments, traversal, backslashes, repeated separators and malformed percent escapes.
- Encoded separators, encoded dot segments, NUL/control characters, whitespace padding and non-ASCII route aliases.
- Any route that is not in the compile-time allowlist.

Do not normalize an invalid URI into a valid one. Parse once, validate the original representation, then map the canonical route to a fixed resource identifier.

## Handler requirements

- Register the scheme only with the browser's internal navigation handler.
- Set a non-network, non-file origin for internal pages and apply a restrictive Content Security Policy.
- Deny external navigation from internal privileged pages unless a user action explicitly opens a validated HTTPS destination in a normal tab.
- Never expose privileged IPC, filesystem, account tokens or native APIs to arbitrary web content.
- Use context isolation, sandboxed renderer processes and a narrow, origin-checked message bridge.
- Ensure internal pages cannot embed remote frames or load remote active content by default.
- Keep the route parser independent of UI rendering and test it with fuzzing.

## Cryptographic transport

Normal websites continue to use standard HTTPS with Chromium's TLS implementation, certificate validation and current cryptographic policy. AHM must never suppress certificate errors or invent a custom cipher suite.

For AHM account and sync APIs, use HTTPS with modern TLS, strict origin validation, short-lived sessions and authenticated encryption at the application layer for sync payloads.

## Release gate

The protocol is not considered production-ready until every platform's handler is registered, all allowlist and fuzz tests pass, navigation boundaries are verified, and a security review confirms that untrusted web content cannot reach privileged AHM resources.
