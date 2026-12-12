# AHM Browser account and sync API

This directory contains the source currently deployed as the Cloudflare Worker.

## Production endpoint

- Base URL: https://ahm-browser-api.ahmterra.workers.dev
- Health: GET /v1/health
- GitHub OAuth start: GET /auth/github/start
- OAuth callback: GET /auth/github/callback
- Current account: GET /v1/me
- Sync upload: POST /v1/sync/push
- Sync download: POST /v1/sync/pull
- Logout: POST /v1/auth/logout

## Required Worker bindings

Secrets:
- TURSO_URL
- TURSO_AUTH_TOKEN
- GITHUB_CLIENT_SECRET

Plain-text variable:
- GITHUB_CLIENT_ID

NABEGHE_API_KEY is retained for the separate AI integration.

## GitHub OAuth App

Set the callback URL exactly to:
https://ahm-browser-api.ahmterra.workers.dev/auth/github/callback

The OAuth App must request only read:user. Never commit OAuth secrets.

## Sync payload

Allowed collections: bookmarks, history, settings, tabs, extensions, vault.

Each pushed record has collection, id, payload (string), revision (positive integer), and optional deleted=true. The payload is opaque to the server. The browser client must encrypt vault records before upload; passwords must never be sent as plaintext.

The sync API is account-scoped. It syncs devices signed into the same AHM Browser account; it does not share data between unrelated accounts.

## Important implementation notes

- Sessions are opaque random tokens. Only SHA-256 token hashes are stored in Turso.
- Session cookies are HttpOnly, Secure, SameSite=Lax.
- OAuth state is checked against a short-lived HttpOnly cookie.
- GitHub access tokens are used only to fetch the profile and are not persisted.
- The API creates its SQL tables on demand.
- OAuth is not usable until GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET are configured.
- The desktop/mobile clients still need to implement the sign-in callback handoff and sync engine.
