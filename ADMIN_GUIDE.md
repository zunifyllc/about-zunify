# Administrator Guide — About Zunify

The About Zunify Enterprise Admin Console (`/admin`) is protected by **official Neon Auth** (`@neondatabase/auth`) and server-enforced **6-role RBAC** stored in Neon PostgreSQL.

## 1. Official Super Admin Activation (`zunifytechllc@gmail.com`)

Public administrator registration is permanently disabled. Only the verified owner account (`ADMIN_EMAIL=zunifytechllc@gmail.com`) can claim the initial Super Admin role:

1. Ensure the Neon Auth account for `zunifytechllc@gmail.com` exists and its email is verified in your Neon Console.
2. Ensure `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, `ADMIN_EMAIL=zunifytechllc@gmail.com`, and `ADMIN_BOOTSTRAP_SECRET` are configured in your deployment environment.
3. Visit `/sign-in` and sign in with `zunifytechllc@gmail.com` using your **Neon Auth** credentials.
4. Once Neon Auth verifies your identity, `/sign-in` displays the **Protected Super Admin Activation** step. Enter your `ADMIN_BOOTSTRAP_SECRET` and click **Activate Super Admin**.
5. The server verifies your live Neon Auth session, confirms `emailVerified === true` and `email === ADMIN_EMAIL`, binds your Neon Auth user ID (`neon_auth_user_id`) to the `Super Admin` role in Neon PostgreSQL, and writes a permanent lock (`system_flags['super_admin_bootstrap_completed'] = 'true'`).
6. **Post-Activation Hardening**: After activation succeeds, remove `ADMIN_BOOTSTRAP_SECRET` from Vercel environment variables and redeploy. Even if left present, the database lock permanently rejects any subsequent bootstrap attempts.

## 2. Six Administrative Roles & Permissions

| Role | Capabilities |
| --- | --- |
| **Super Admin** | Full access across all 16 modules, RBAC user management, global settings, redirects, and audit logs. |
| **Admin** | Manage products, categories, newsroom, homepage, leadership, innovation, careers, forms, media, and settings (cannot manage Super Admin users). |
| **Product Manager** | Create/edit products, update lifecycle statuses (`Coming Soon` → `Live`, etc.), manage features, FAQs, releases, downloads, and product launch subscribers. |
| **Editor** | Create, edit, and publish newsroom articles, press releases, static pages, commitments, and innovation updates. |
| **Media Manager** | Upload, replace, organize, and delete Uploadthing media assets (corporate logos, product logos, screenshots, homepage & news imagery). |
| **Viewer** | Read-only access to the admin overview, catalog telemetry, and reports. |

## 3. Authorizing Additional Administrators (Passwordless RBAC)

About Zunify never stores or manages passwords locally:
1. Have the team member create and verify their account in official Neon Auth.
2. In `/admin` → **Users & Roles**, a Super Admin adds their email address, assigns one of the 6 roles, and optionally enters their Neon Auth User ID.
3. When the team member signs in at `/sign-in` via Neon Auth, the server verifies their identity and automatically links their `neon_auth_user_id` to their pre-authorized RBAC profile.

## 4. Media Library & Uploadthing Cloud Storage

All uploads in `/admin` → **Media Library** go directly to **Uploadthing v7** cloud storage (never local disk):
- **Upload Categories**: Corporate Branding (`corporateLogo`), Product Logos (`productLogo`), Product Screenshots (`productScreenshot`), Homepage Images (`homepageImage`), News Images (`newsImage`), and Private Resumes (`privateResume`).
- **Asset Replacement**: Replace any existing Uploadthing asset in place — the server uploads the new file, updates the Neon PostgreSQL `media_assets` record, and deletes the superseded file key from Uploadthing.
- **Asset Deletion**: Deleting a media record permanently removes both the Uploadthing file key and the Neon PostgreSQL row.
- **Private Resumes**: Career applicant resumes are uploaded with `private` ACL and accessed by authorized administrators exclusively via short-lived (5-minute) signed Uploadthing URLs (`GET /api/admin/media/private/:id`).
