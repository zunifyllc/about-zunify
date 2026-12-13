# Deployment Guide — GitHub (`about-zunify`) & Vercel (`https://about.zunify.site`)

This guide covers deploying **About Zunify** to production with **Neon PostgreSQL**, **official Neon Auth**, **Uploadthing v7**, and **Vercel**.

## 1. Push Repository to GitHub (`about-zunify`)

```bash
git init
git add .
git commit -m "Production release: About Zunify with official Neon Auth, Drizzle Neon PostgreSQL, and Uploadthing v7"
git branch -M main
git remote add origin https://github.com/<your-org-or-user>/about-zunify.git
git push -u origin main
```

Verify `.gitignore` excludes `.env`, `.env.local`, `node_modules/`, and `dist/` before pushing.

## 2. Configure Neon PostgreSQL & Neon Auth

1. Create or open your Neon project in the Neon Console and copy the PostgreSQL connection string (`DATABASE_URL`).
2. Enable **Neon Auth** in the Neon Console, add `https://about.zunify.site` as a trusted domain/origin, and copy `NEON_AUTH_BASE_URL`.
3. Create and email-verify the owner account `zunifytechllc@gmail.com` in Neon Auth.
4. Apply the versioned Drizzle migration and run the idempotent seed script against your live Neon database:

```bash
export DATABASE_URL="postgresql://..."
npm run db:migrate
npm run db:seed
```

> `drizzle.config.ts` restricts Drizzle strictly to `schemaFilter: ['public']` and never modifies Neon Auth-owned tables (`neon_auth.*`). `npm run db:seed` uses `onConflictDoNothing()` and never resets existing production data.

## 3. Configure Uploadthing v7

1. Create an Uploadthing v7 application in the Uploadthing dashboard.
2. Copy the API token into `UPLOADTHING_TOKEN`.
3. Ensure your application allows public assets (`public-read`) and private signed files (`private` ACL) for career resumes.

## 4. Deploy to Vercel (`https://about.zunify.site`)

1. Import the `about-zunify` GitHub repository in Vercel.
2. Configure the **9 canonical environment variables** in Vercel Project Settings → Environment Variables (Production):
   - `NEXT_PUBLIC_SITE_URL=https://about.zunify.site`
   - `DATABASE_URL=<Neon PostgreSQL connection string>`
   - `NEON_AUTH_BASE_URL=<Neon Auth Base URL>`
   - `NEON_AUTH_COOKIE_SECRET=<openssl rand -hex 32>`
   - `UPLOADTHING_TOKEN=<Uploadthing v7 token>`
   - `ADMIN_EMAIL=zunifytechllc@gmail.com`
   - `ADMIN_BOOTSTRAP_SECRET=<openssl rand -hex 32>` (temporary — remove after Super Admin activation)
   - `CRON_SECRET=<openssl rand -hex 32>`
   - `GOOGLE_SITE_VERIFICATION=<Google Search Console token>`
3. Build settings (pre-configured in `vercel.json`):
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Scheduled Cron: `/api/cron/maintenance` (daily at `03:00 UTC`, authenticated via `Authorization: Bearer <CRON_SECRET>`)
4. Attach custom domain `about.zunify.site` in Vercel Domains and verify HTTPS SSL issuance.

## 5. Activate Super Admin & Lock Bootstrap

1. Open `https://about.zunify.site/api/health` and confirm:
   - `database.status = "Verified"`
   - `auth.neonAuthConfigured = true`
   - `storage.configured = true`
   - `runtime.missingRequiredForProduction = []`
2. Visit `https://about.zunify.site/sign-in`, sign in with `zunifytechllc@gmail.com` via Neon Auth, and complete the one-time Super Admin activation with `ADMIN_BOOTSTRAP_SECRET`.
3. Confirm access to `/admin`, test sign-out and sign-in persistence, and verify unauthenticated requests to `/api/admin/overview` return HTTP `401`.
4. Delete `ADMIN_BOOTSTRAP_SECRET` from Vercel Environment Variables and trigger a clean redeploy.

## 6. Post-Deployment Smoke Checklist

- Verify `https://about.zunify.site/sitemap.xml` includes all 50 products and 5 categories.
- Verify `https://about.zunify.site/robots.txt` blocks `/admin` and `/api/` and references `https://about.zunify.site/sitemap.xml`.
- Verify `https://about.zunify.site/feed.xml` returns valid RSS 2.0 XML.
- Test live Uploadthing uploads in `/admin` → **Media Library** (logo, product image, replace, delete) and private resume upload on `/about/careers`.
