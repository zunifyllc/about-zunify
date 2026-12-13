# About Zunify

Official corporate website, 50-product ecosystem hub, and role-based content administration platform for **Zunify LLC** (`https://about.zunify.site`).

## Architecture Highlights

- **50-Product Ecosystem across 5 Categories**: `PDF & Documents`, `Image & Creative`, `Calculators & Finance`, `Video & Audio`, and `Developer & Everyday Utilities` (all unverified products initialized cleanly as `Coming Soon`).
- **Live Neon PostgreSQL + Drizzle ORM**: 30 relational tables in the `public` schema (`src/db/schema.ts`), versioned SQL migrations (`drizzle/0000_init_about_zunify.sql`), and idempotent seeding (`src/db/seed.ts`) with strict isolation from `neon_auth`.
- **Official Neon Auth + 6-Role RBAC**: Managed `@neondatabase/auth` (`createAuthServer`) server-side cookie sessions bound to Neon PostgreSQL `user_profiles.neon_auth_user_id` (`Super Admin`, `Admin`, `Product Manager`, `Editor`, `Media Manager`, `Viewer`), disabled public admin registration, and one-time protected Super Admin activation for `zunifytechllc@gmail.com`.
- **Live Uploadthing v7 Storage**: Official `uploadthing/express` FileRouter (`/api/uploadthing`) and `UTApi` for corporate logos, product logos, product screenshots, homepage/news imagery, replacement, deletion, and private signed career resumes. Zero local filesystem fallback.
- **Dynamic SEO & Feeds**: Live `/sitemap.xml`, `/robots.txt`, `/feed.xml`, OpenGraph/Twitter metadata, favicon, and optional `GOOGLE_SITE_VERIFICATION` meta tag injection.

## Standardized Environment Variables

See [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md) and `.env.example` for the exact 9 canonical variables:
- `NEXT_PUBLIC_SITE_URL` (`https://about.zunify.site`)
- `DATABASE_URL`
- `NEON_AUTH_BASE_URL`
- `NEON_AUTH_COOKIE_SECRET`
- `UPLOADTHING_TOKEN`
- `ADMIN_EMAIL` (`zunifytechllc@gmail.com`)
- `ADMIN_BOOTSTRAP_SECRET` (remove after Super Admin activation)
- `CRON_SECRET`
- `GOOGLE_SITE_VERIFICATION` (optional)

## Scripts

```bash
npm run dev          # Start Express + Vite dev server on port 3000
npm run typecheck    # Run TypeScript type checks
npm run lint         # Run linter / type check
npm run test         # Run unit & backend security tests (node:test via tsx)
npm run build        # Build production frontend bundle to dist/
npm run start        # Run production Express server (server.ts)
npm run db:generate  # Generate versioned Drizzle SQL migration
npm run db:migrate   # Apply Drizzle SQL migrations safely
npm run db:seed      # Run idempotent 50-product + 5-category seed
```

## Documentation

- [Complete Project Audit](./ABOUT_ZUNIFY_COMPLETE_PROJECT_AUDIT.md)
- [Architecture Overview](./ARCHITECTURE.md)
- [Database Schema](./DATABASE_SCHEMA.md)
- [Environment Variables](./ENVIRONMENT_VARIABLES.md)
- [Administrator Guide](./ADMIN_GUIDE.md)
- [Deployment Guide](./DEPLOYMENT_GUIDE.md)
- [Security Report](./SECURITY_REPORT.md)
- [Test Report](./TEST_REPORT.md)
- [Product Inventory (All 50 Products)](./PRODUCT_INVENTORY.md)
- [Brand Guidelines](./BRAND_GUIDELINES.md)
