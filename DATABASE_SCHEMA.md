# Database Schema — About Zunify (Neon PostgreSQL + Drizzle ORM)

About Zunify uses **Neon PostgreSQL** managed with **Drizzle ORM** (`src/db/schema.ts`) and versioned SQL migrations (`drizzle/0000_init_about_zunify.sql`).

## Schema Isolation & Migration Safety

- `drizzle.config.ts` sets `schemaFilter: ['public']` so Drizzle exclusively manages About Zunify application tables in the `public` schema and **never modifies or inspects Neon Auth-owned `neon_auth` schema tables**.
- All migrations in `drizzle/` are additive and non-destructive (no `DROP TABLE`, no destructive resets).
- `src/db/seed.ts` uses `onConflictDoNothing()` across every table, making seeding 100% idempotent without overwriting existing production edits.

## PostgreSQL Enums (`public` schema)

- `admin_role`: `Super Admin`, `Admin`, `Product Manager`, `Editor`, `Media Manager`, `Viewer`
- `product_lifecycle_status`: `Planned`, `Research`, `In Development`, `Alpha`, `Beta`, `Coming Soon`, `Live`, `Maintenance`, `Discontinued`, `Archived`
- `publishing_status`: `Draft`, `Pending Review`, `Scheduled`, `Published`, `Private`, `Archived`

## Application Tables (30 Tables)

### Product Ecosystem (10 Tables)
1. `product_categories` — 5 approved categories (`PDF & Documents`, `Image & Creative`, `Calculators & Finance`, `Video & Audio`, `Developer & Everyday Utilities`) with unique `slug` index.
2. `product_platforms` — 9 target platforms (`Website`, `Web Application`, `Android Application`, `iOS Application`, `Chrome Extension`, `Firefox Extension`, `Microsoft Edge Extension`, `Desktop Application`, `Progressive Web Application`).
3. `products` — All 50 approved products (initialized as `Coming Soon` with `official_url = null` until verified live), FK → `product_categories.id`, indexed on `category_id`, `lifecycle_status`, and `slug` (unique).
4. `product_platform_assignments` — Many-to-many join between `products` and `product_platforms` (cascade delete, composite indexes).
5. `product_features` — Structured feature list per product (FK → `products.id`).
6. `product_faqs` — Product FAQs (FK → `products.id`).
7. `product_releases` — Versioned release notes (FK → `products.id`).
8. `product_downloads` — Official verified download links per platform (FK → `products.id`).
9. `product_relationships` — Related products cross-links (FK → `products.id` & `related_product_id`).
10. `product_status_history` — Lifecycle transition audit history (FK → `products.id`).

### Corporate Content, Innovation & Publishing (9 Tables)
11. `site_settings` — Global corporate identity, SEO defaults, verification metadata, and footer configuration.
12. `homepage_sections` — Configurable homepage module ordering and visibility.
13. `navigation_items` — Top-level header navigation configuration.
14. `footer_sections` — 6-column corporate footer links.
15. `leadership_profiles` — Official leadership entries (supports verified biographies).
16. `company_commitments` — Privacy, Security, Accessibility, Responsible Technology, and Trust commitments.
17. `innovation_projects` — Zunify Labs, Research, and Experiments initiatives.
18. `roadmap_items` — Public ecosystem milestones.
19. `articles` — Newsroom articles and press releases (unique `slug`, sanitized rich HTML).
20. `pages` — Managed corporate/legal pages (`About`, `Privacy`, `Terms`, `Support`, `Brand Assets`, etc.).

### Community, Forms & Careers (5 Tables)
21. `newsletter_subscribers` — Consent-tracked subscribers with unique `email` and `unsubscribe_token`.
22. `product_subscriptions` — Coming Soon launch & product update sign-ups (FK → `products.id`, unique `unsubscribe_token`).
23. `contact_messages` — Categorized contact inquiries (`General Enquiries`, `Product Support`, `Business Partnerships`, `Media Enquiries`, `Career Enquiries`, `Feedback`, `Report a Problem`).
24. `job_listings` — Open positions managed by admins.
25. `job_applications` — Career applications with optional FK → `media_assets.id` for private Uploadthing resumes.

### Media, Auth RBAC, SEO & Governance (5 Tables)
26. `media_assets` — Tracks Uploadthing file keys (`uploadthing_key`), URLs, MIME types, sizes, categories, `is_private` flag, and `storage_provider` (`uploadthing` or `bundled`).
27. `redirects` — Dynamic 301/302 URL redirect rules (`from_path` unique).
28. `user_profiles` — Application RBAC profiles linked via unique `neon_auth_user_id` and `email` (zero local password hashes stored).
29. `audit_logs` — Immutable administrative action trail (`actor_email`, `actor_role`, `action`, `resource_type`, `resource_id`, `summary`).
30. `system_flags` — Atomic one-time system state locks (e.g., `super_admin_bootstrap_completed`).

## Database Commands

```bash
npm run db:generate   # Generate new versioned Drizzle SQL migration
npm run db:migrate    # Apply pending Drizzle SQL migrations safely
npm run db:seed       # Run idempotent 50-product + 5-category seed script
```
