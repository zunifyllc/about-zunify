# Product Management Guide — About Zunify

About Zunify ships with **50 approved products** across **5 categories**, all initialized in `Coming Soon` status. This guide explains how to manage, expand, and officially launch products through `/admin`.

## Product Lifecycle Statuses

| Status | Public Behavior | Requirements |
| --- | --- | --- |
| `Coming Soon` | Visible in `/products`, `/coming-soon`, category/platform hubs, and launcher. Displays **Notify me at launch** CTA. | Default initial state. Zero live URLs required. |
| `In Development` | Visible with honest development status and waitlist capture. | No fabricated launch date. |
| `Beta` | Visible with beta notice; may link to a verified public beta URL if provided. | Valid `https://` URL if linked. |
| `Live` | Appears in `/products/available` and shows an official **Visit Product** external link button. | **Strictly requires a verified public `http://` or `https://` `primaryUrl`** (enforced server-side). |
| `Planned` / `Experimental` | Visible in ecosystem discovery or Zunify Labs contexts. | Optional roadmap link. |
| `Maintenance` | Temporarily flags maintenance notice while preserving detail page SEO. | None. |
| `Archived` | Removed from active promotion and launcher. | Admin action logged. |

## Launching a Product (Step-by-Step)

1. Sign in to `/admin` as `Super Admin`, `Admin`, or `Product Manager`.
2. Open **Product Ecosystem → All Products** and select the product (for example, `ZunifyPDF`).
3. Enter the verified public production URL in **Primary Live URL** (e.g., `https://pdf.zunify.site`) and any verified store links (Android, iOS, Chrome Web Store, etc.).
4. Update **Status** from `Coming Soon` to `Live`.
5. Update **Launch Date Label** only once the official date is confirmed.
6. Save changes. Immediately:
   - The product appears in `/products/available`.
   - Homepage, directory, and `/api/health` live counters increment automatically.
   - The product detail page switches its primary CTA from waitlist-only to **Open Product** while preserving documentation and support links.
   - An audit log entry records the transition.

## Adding Product #51 and Beyond

1. In **Product Ecosystem → All Products**, click **Add Product**.
2. Provide a unique name and lowercase hyphenated slug (auto-normalized).
3. Select one of the 5 categories (or create a new category in **Categories**), assign target platforms, set visibility (`Draft` while preparing, `Public` when ready), and populate overview, audience, benefits, planned features, and FAQs.
4. Saving immediately creates `/products/[slug]`, updates search indexing, and includes public products in `/sitemap.xml`.

## Exporting Waitlist Subscribers Before Launch

1. Open **Audience & Inbox → Launch Waitlists**.
2. Filter by product slug (e.g., `zunify-pdf`).
3. Click **Export CSV** to download verified launch notification subscribers for that product.
