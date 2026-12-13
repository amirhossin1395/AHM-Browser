# AHM Browser Cloudflare Worker

Copyright © 2026 AHM

This directory contains the version-controlled source for the account and sync API. It is the proposed source of truth for the Worker currently named `ahm-browser-api`.

**Important:** committing this file does not deploy it. The live Worker must not be replaced until staging checks pass and the maintainer explicitly approves the production deployment.

## Runtime bindings and secrets

Required secret/environment bindings:
- `TURSO_URL`
- `TURSO_AUTH_TOKEN`
- `GITHUB_CLIENT_ID`
- `GITHUB_CLIENT_SECRET`

Optional:
- `ALLOWED_ORIGINS`: comma-separated exact HTTPS origins for browser clients.
- `DISABLE_LEGACY_PLAINTEXT_SYNC=true`: disable the old v1 plaintext sync API after all clients migrate to v2.

Never commit secret values, OAuth codes, session cookies or passwords.

GitHub OAuth callback:
`https://ahm-browser-api.ahmterra.workers.dev/auth/github/callback`

## Database migration

On first use, the Worker creates the existing account/session/sync tables if absent, then adds nullable `username`, `password_salt`, `password_hash`, and `password_iterations` columns to `accounts`. It also creates a unique username index, auth rate-limit buckets, and the encrypted `sync_records_v2` table.

Existing GitHub accounts and sessions are preserved. Username/password accounts use a `local:<uuid>` sentinel in the legacy `github_user_id` column to keep the current schema compatible; the actual username and password verifier are stored in the new columns. Linking a GitHub identity is an authenticated OAuth flow and refuses identities already linked to another account.

Before production rollout:
1. Take a verified Turso backup.
2. Run the Worker against a staging database with the same schema.
3. Verify that migration preserves existing account IDs, sessions and sync records.
4. Test concurrent registration attempts for the same normalized username.
5. Test login throttling, password change, logout-all and account deletion.
6. Verify account deletion removes both legacy and encrypted cloud sync records.
7. Only then schedule the production migration.

## Authentication routes

- `POST /v1/auth/register`: username/password registration.
- `POST /v1/auth/login`: username/password login.
- `POST /v1/auth/password/change`: change password after reauthentication.
- `GET /auth/github/start`: GitHub sign-in with state and PKCE.
- `GET /auth/github/start?mode=link`: link GitHub to the currently authenticated AHM account.
- `GET /auth/github/callback`: validate OAuth state, exchange the code and issue an AHM session.
- `GET /v1/me`: current account and available authentication methods.
- `POST /v1/auth/logout`: revoke current session.
- `POST /v1/auth/logout-all`: revoke all account sessions.
- `POST /v1/account/delete`: delete the account and all cloud sync data after recent authentication and username confirmation.

Sessions use random opaque tokens; only SHA-256 token hashes are stored in Turso. Cookies are Secure, HttpOnly and SameSite=Lax. Passwords are processed with PBKDF2-HMAC-SHA-256 (600,000 iterations) and unique random salts. The Worker uses generic login failures and database-backed rolling rate limits.

Password reset/recovery is not yet implemented. Do not market account recovery as available until a verified recovery flow exists.

## Sync routes

Legacy:
- `POST /v1/sync/push`
- `POST /v1/sync/pull`

These accept plaintext JSON payload strings for compatibility with the earlier smoke test. They are transitional and must not be used by a production client for passwords, vault data or other sensitive information.

Encrypted v2:
- `POST /v2/sync/push`
- `POST /v2/sync/pull`

V2 stores only client-encrypted ciphertext plus nonce, key ID, schema version, revision and synchronization metadata. The Worker never receives the encryption key. The client must use a reviewed key-derivation and AES-256-GCM implementation, generate a fresh 96-bit nonce for every encryption under a key, authenticate record identity/type/version as associated data, and keep private browsing data excluded by default.

The v2 server implementation does not itself make the browser client end-to-end encrypted. A client-side encryption engine, conflict UI, key recovery/export, device revocation and two-device tests are still required before describing sync as production-ready.

## Local validation

Use Node.js 22 or later:

```sh
node --check cloudflare/worker.js
```

Production deployment is deliberately not part of CI. Review the diff, test a staging Worker/database, confirm all secrets and bindings exist, and obtain explicit maintainer approval before publishing a new version.
