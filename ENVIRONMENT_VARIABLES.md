# Environment Variables — About Zunify

About Zunify standardizes on **9 canonical environment variables**. All duplicate, deprecated, or non-standard variables have been audited and removed from `.env.example`, runtime code (`src/server/env.ts`), Drizzle configuration (`drizzle.config.ts`), and deployment guides.

## Canonical Environment Variables

| Variable | Required in Production | Scope | Purpose | Canonical / Example Value |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public / Server | Canonical production URL for metadata, OpenGraph, RSS feed, `robots.txt`, `sitemap.xml`, and same-origin CSRF checks. | `https://about.zunify.site` |
| `DATABASE_URL` | Yes | Server only | Live Neon PostgreSQL connection string used by Drizzle ORM (`drizzle-orm/neon-http`), Drizzle migrations (`drizzle-kit`), and idempotent seeding. | `postgresql://user:pass@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require` |
| `NEON_AUTH_BASE_URL` | Yes | Server only | Official Neon Auth base URL from the Neon Console for `@neondatabase/auth/server` (`createAuthServer`). | `https://ep-xxxx.neonauth.region.aws.neon.tech/neondb/auth` |
| `NEON_AUTH_COOKIE_SECRET` | Yes | Server only | 32+ character high-entropy secret required by `@neondatabase/auth` to sign and encrypt session cookies. | Generate with `openssl rand -hex 32` |
| `UPLOADTHING_TOKEN` | Yes | Server only | Uploadthing v7 API token used by `uploadthing/express` (`/api/uploadthing`) and `UTApi` for public assets and private signed resumes. | `eyJhcGlLZXkiOiJ...` |
| `ADMIN_EMAIL` | Yes | Server only | The sole verified Neon Auth email permitted to claim the one-time Super Admin activation. | `zunifytechllc@gmail.com` |
| `ADMIN_BOOTSTRAP_SECRET` | Yes (during activation) | Server only | High-entropy one-time secret required alongside a verified Neon Auth session for `zunifytechllc@gmail.com` to activate Super Admin. Clear or remove after activation completes. | Generate with `openssl rand -hex 32` |
| `CRON_SECRET` | Yes | Server only | Bearer token authenticating scheduled `/api/cron/maintenance` invocations on Vercel. | Generate with `openssl rand -hex 32` |
| `GOOGLE_SITE_VERIFICATION` | Optional | Server → HTML meta | Google Search Console verification token injected into `<meta name="google-site-verification">`. | Verification token from Google Search Console |

## Environment Variable Audit (Removed / Deprecated)

The following variables were audited and removed to maintain a strict single-source-of-truth configuration:

| Audited Variable | Decision | Rationale |
| --- | --- | --- |
| `DATABASE_URL_UNPOOLED` | **Removed** | Redundant; `drizzle.config.ts`, `src/db/seed.ts`, and `src/db/ensureReady.ts` operate directly on `DATABASE_URL`. |
| `NEON_AUTH_JWKS_URL` | **Removed** | Redundant; `@neondatabase/auth` (`createAuthServer`) resolves JWKS and session verification directly from `NEON_AUTH_BASE_URL`. |
| `AUTH_SESSION_SECRET` | **Removed** | Legacy custom HMAC session token signing was eliminated in favor of official Neon Auth signed cookies (`NEON_AUTH_COOKIE_SECRET`). |
| `APP_URL` | **Removed** | Duplicate of canonical `NEXT_PUBLIC_SITE_URL`. |
| `INITIAL_SUPER_ADMIN_EMAIL` | **Removed** | Standardized to canonical `ADMIN_EMAIL=zunifytechllc@gmail.com`. |

## Production Fail-Closed Behavior

- **Production (`NODE_ENV=production` or `VERCEL=1`)**: Missing `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, `UPLOADTHING_TOKEN`, or `CRON_SECRET` fails closed with HTTP `503 Service Unavailable`. About Zunify never falls back to local authentication, local filesystem uploads, or in-memory/JSON file databases.
- **No Client Secret Exposure**: All sensitive credentials remain strictly server-side (`process.env`). Never commit `.env` or `.env.local` files to GitHub.
