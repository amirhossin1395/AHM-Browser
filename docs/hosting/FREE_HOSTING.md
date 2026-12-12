# AHM Browser online services: free-tier deployment

## Recommendation

Use Cloudflare for the first hosted version:

- **Cloudflare Pages** for the public website and static dashboard.
- **Cloudflare Workers** for small HTTPS APIs and authentication/session endpoints.
- **D1** for relational application data.
- **R2** for user-uploaded objects only when required.
- **Durable Objects** only for features that truly need coordinated realtime state.

This is a serverless deployment, not one always-running virtual machine. Keep the number of deployed services small: start with one Worker API and one Pages site, then split only when there is a measured reason.

## Why not use a free Render web service as the primary API?

Render's free web services spin down after 15 minutes without inbound traffic and can take about a minute to start again. Their local filesystem is ephemeral. Free Render Postgres databases expire after 30 days. This is useful for prototypes, but is a poor fit for a browser account/sync API that should feel consistently available.

## Important limits

Cloudflare Workers Free has request and CPU limits. Keep request handlers short, avoid CPU-heavy work, and check the current official limits before launch. A full Chromium build, browser rendering engine, persistent Go daemon, or long-running worker does not belong inside a Workers request handler.

The existing Go core in this repository is not automatically deployable as a conventional long-running server on Workers. Keep it as a separate component until a deliberate Workers-compatible API implementation or a suitable Go hosting target is selected.

## Suggested first deployment shape

```text
AHM Browser (Windows / Linux / Android)
              |
              | HTTPS
              v
       Cloudflare Worker API
          |          |
          v          v
         D1          R2
              ^
              |
       Cloudflare Pages
       (site / dashboard)
```

## Security and operations

- Use HTTPS for every hosted API.
- Never put API secrets in the browser app or public Pages assets.
- Store secrets as Worker secrets, not source code or ordinary public environment variables.
- Enforce authentication, authorization, input validation, rate limits, and per-account data isolation.
- Do not store browser master passwords or unencrypted Vault contents on the server.
- Treat free tiers as development/early-launch capacity, not a production availability guarantee.
- Configure usage alerts and avoid enabling paid resources without the account owner's explicit choice.

## Official documentation

- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Render free services: https://render.com/docs/free
- Render free-service behavior: https://render.com/articles/do-render-apps-sleep-or-have-cold-starts
