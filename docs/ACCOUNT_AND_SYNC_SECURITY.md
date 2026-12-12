# AHM Browser account and sync security specification

Copyright © 2026 AHM

Status: implementation contract, not a claim that every endpoint is deployed.

## Product requirements

AHM Browser accounts support:
- Registration and sign-in with a unique username and password.
- Sign-in with GitHub OAuth.
- Explicit linking and unlinking of GitHub to an existing AHM account.
- Account profile, active sessions, sign-out-all-devices and account deletion.
- Optional cross-device sync for bookmarks, settings, history, open tabs and user-selected browser data.

A GitHub identity is an authentication method, not the AHM account's primary key. Use an immutable random AHM account UUID as the account identifier.

## Password authentication

- Normalize usernames consistently; enforce a documented character set and length.
- Store only a salted password verifier. Prefer Argon2id with parameters benchmarked for the Worker runtime. If the deployment cannot safely run Argon2id, use a reviewed, high-work-factor password KDF supported by the runtime. Never store plaintext passwords or reversible password encryption.
- Enforce minimum password length, reject known-compromised/common passwords where a suitable service is available, and never impose arbitrary composition rules as the only strength control.
- Rate-limit registration, login, password reset and username lookup by account and network signals. Add progressive delays and abuse monitoring without permanently locking users out.
- Return generic authentication errors to reduce account enumeration.
- Password reset must use a short-lived, single-use, hashed reset token and must revoke existing sessions after a successful reset.
- Never log passwords, reset tokens, OAuth codes, access tokens, session cookies or encryption keys.

## Session model

- Use opaque, cryptographically random session tokens. Store only a keyed hash or secure hash of the token server-side.
- Web sessions use Secure, HttpOnly and SameSite cookies. Do not expose session tokens to renderer JavaScript or localStorage.
- Rotate session identifiers after authentication and privilege changes. Support expiry, revocation, per-device session listing and sign-out-all.
- Require CSRF protection for cookie-authenticated state-changing requests. Validate Origin and use a CSRF token where appropriate.
- Use HTTPS only. Reject cleartext API traffic and invalid TLS certificates.

## GitHub OAuth

- Use Authorization Code flow with PKCE, unpredictable state, exact redirect URI matching and one-time state validation.
- Request only the minimum identity scopes required.
- Do not silently merge accounts by matching email addresses. Linking must be an authenticated, explicit user action.
- Validate the OAuth response server-side and bind the provider subject to the AHM account UUID.
- Keep GitHub client secrets exclusively in server-side secret storage.

## Encrypted synchronization

Sync is opt-in and independently configurable by data category. The server stores opaque encrypted records and metadata needed for versioning, conflict resolution and quota enforcement.

- Encrypt data on the client before upload. The sync service must not receive the user's vault master password or plaintext sync key.
- Derive a sync key from a user-held secret using a memory-hard KDF, with a unique random salt and versioned parameters. Use a separate key hierarchy for vault entries and sync records.
- Use authenticated encryption such as AES-256-GCM with a fresh, unique 96-bit nonce for every encryption under a key. Never reuse a nonce with the same key.
- Authenticate record type, schema version, account UUID, record UUID and revision as associated data.
- Support key rotation, recovery/export, device removal and complete sync deletion.
- Use optimistic revisions and deterministic conflict handling. Do not silently overwrite a newer record.
- Treat server timestamps and record metadata as untrusted input. Validate sizes, schemas, record types and quotas.
- Keep private browsing data, passwords and payment data out of sync by default. Require a clear, separate opt-in for sensitive categories.
- Provide pause, per-category controls, last-sync status, conflict review and delete-cloud-data controls.

## Suggested API surface

All endpoints are versioned under `/v1` and require TLS.

| Endpoint | Purpose |
|---|---|
| POST /v1/auth/register | Create username/password account |
| POST /v1/auth/login | Authenticate with username/password |
| POST /v1/auth/password/change | Change password after reauthentication |
| POST /v1/account/delete | Delete account and all cloud sync data after recent authentication |
| POST /v1/auth/logout | Revoke current session |
| POST /v1/auth/logout-all | Revoke all account sessions |
| POST /v1/auth/password/reset/request | Begin password reset |
| POST /v1/auth/password/reset/complete | Complete one-time reset |
| GET /v1/me | Return current AHM account |
| GET /v1/auth/github | Begin OAuth with state and PKCE |
| GET /v1/auth/github/callback | Validate OAuth callback |
| POST /v1/auth/github/link | Explicitly link GitHub identity |
| DELETE /v1/auth/github/link | Unlink GitHub identity |
| GET /v1/sync/manifest | Fetch encrypted record revisions |
| PUT /v1/sync/records/{id} | Create or update one encrypted record |
| GET /v1/sync/records/{id} | Fetch one encrypted record |
| DELETE /v1/sync/records/{id} | Delete one encrypted record |
| DELETE /v1/sync/account | Delete cloud sync data |

The version-controlled Worker source now defines username/password registration and login, GitHub OAuth with PKCE, account linking, password change, logout-all, account deletion and encrypted v2 sync endpoints. It is not yet deployed to the live Worker. The already deployed service's earlier GitHub login and v1 push/pull smoke tests do not prove that the new routes work, that v2 client encryption is implemented, or that durable storage and cross-device conflict handling are complete.

## Acceptance gates

- Automated tests for password KDF, username normalization, session expiry/revocation, CSRF, OAuth state/PKCE, account linking and rate limiting.
- Security tests prove secrets never appear in logs or client-readable storage.
- Two clean devices can sync, resolve a conflict, revoke one device and recover after reinstall.
- A server-side inspection confirms only ciphertext is stored for opted-in encrypted categories.
- Independent security review before public release.
