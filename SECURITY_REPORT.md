# Security Report — About Zunify

This report documents the production security controls implemented and verified across the About Zunify backend and frontend.

## 1. Official Managed Authentication & Session Security
- **Official Neon Auth Only (`@neondatabase/auth/server`)**: All legacy custom password hashing, local credential storage, and independently signed HMAC session tokens were completely removed. Authentication is handled exclusively by managed Neon Auth (`createAuthServer`) using `NEON_AUTH_BASE_URL` and `NEON_AUTH_COOKIE_SECRET`.
- **Server-Side Session Validation**: Every protected endpoint calls `requireAdmin(permission)`, validating the live Neon Auth cookie session server-side via `getSession()` before resolving the user's Neon PostgreSQL RBAC record by `neon_auth_user_id`.
- **Zero Local Auth Fallback**: In production (`NODE_ENV=production` or `VERCEL=1`), missing Neon Auth or Neon PostgreSQL configuration fails closed with HTTP `503`. No hardcoded passwords or client-side tokens exist anywhere in the codebase.
- **Protected One-Time Super Admin Bootstrap**: Claiming the initial Super Admin role for `zunifytechllc@gmail.com` requires:
  1. An authenticated live Neon Auth session with `emailVerified === true`.
  2. Exact case-insensitive match with canonical `ADMIN_EMAIL` (`zunifytechllc@gmail.com`).
  3. Timing-safe match (`crypto.timingSafeEqual`) against `ADMIN_BOOTSTRAP_SECRET`.
  4. An unlocked `system_flags['super_admin_bootstrap_completed']` record in Neon PostgreSQL — permanently locked after first activation.
- **Unrestricted Admin Registration Disabled**: Public sign-up cannot create or elevate administrative accounts.

## 2. Authorization & 6-Role RBAC
- All six roles (`Super Admin`, `Admin`, `Product Manager`, `Editor`, `Media Manager`, `Viewer`) are enforced server-side on every `/api/admin/*` route via `hasPermission(role, permission)`.
- Super Admins cannot deactivate or demote their own active Super Admin account.
- Every administrative write records an immutable entry in `audit_logs`.

## 3. CSRF, Input Validation, XSS & SSRF Protections
- **Same-Origin CSRF Guard (`verifySameOriginMutation`)**: All cookie-authenticated mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`) under `/api/*` validate `Origin` / `Referer` against `NEXT_PUBLIC_SITE_URL` and the request host.
- **Strict Input Validation (`zod`)**: All public forms, newsletter/product subscriptions, contact inquiries, career applications, and admin CRUD mutations validate payloads with Zod schemas before reaching Drizzle ORM.
- **SQL Injection Prevention**: Every database read and write uses parameterized Drizzle ORM queries against Neon PostgreSQL (zero raw string-interpolated SQL).
- **XSS Sanitization (`sanitizeRichHtml`)**: Newsroom rich HTML content strips `<script>`, `<iframe>`, `<object>`, `<embed>`, inline event handlers (`on*`), and `javascript:`/`data:` URLs.
- **SSRF / Unsafe URL Protection (`validatePublicHttpUrl`)**: Product `officialUrl`, download links, and redirect targets reject `javascript:`, `data:`, `file:`, `localhost`, loopback (`127.0.0.1`, `::1`), and RFC-1918 private network addresses.

## 4. Uploadthing v7 Media & Private Resume Security
- All uploads validate MIME types (`ALLOWED_PUBLIC_MIME_TYPES`, `ALLOWED_RESUME_MIME_TYPES`) and file size caps (4 MB logos, 8 MB public media, 5 MB resumes) and sanitize filenames before uploading to Uploadthing v7.
- Uploadthing Express route handler (`/api/uploadthing`) enforces Neon Auth session + `media:write` RBAC middleware and guards against empty/malformed POST bodies.
- Career applicant resumes upload with `private` ACL and are accessible only to authorized administrators via short-lived (5-minute) signed Uploadthing URLs (`GET /api/admin/media/private/:id`).
- Zero local filesystem upload fallback exists.

## 5. Cron, Rate Limiting & HTTP Security Headers
- `/api/cron/maintenance` validates `Authorization: Bearer <CRON_SECRET>` using `crypto.timingSafeEqual` and rejects unauthorized requests with HTTP `401` (or `503` if unset).
- Sliding-window rate limiting protects auth and public submission endpoints.
- Responses include `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-Powered-By` disabled, and `Strict-Transport-Security` in production.
