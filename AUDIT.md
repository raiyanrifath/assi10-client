# PixelMart Client Audit — Assignment-10_CAT_0006

Audited: `PixelMart.zip` (combined Vite SPA + Express in one folder) against the
Assignment-10 requirement. Values from any `.env` file were not read or copied.

## Requirement summary (client side)

- Next.js App Router client, separate client repository, at least 20 meaningful commits.
- README with project name, purpose, live URL, key features, npm packages used.
- Frontend config keys in environment variables; no secrets in client.
- Public shell: navbar (logo, Home, Explore Products, Become a Seller, Login/Register
  for guests, role Dashboard + Logout when logged in), footer (logo, description,
  quick links, contact/social, Privacy, Terms, copyright).
- Pages: Home, Explore, Product Details, Become a Seller, About, Contact, Login,
  Register, Privacy, Terms; protected Profile, Checkout, Payment Success/Failed/
  Cancelled, Unauthorized, Not Found; loading and error pages.
- Better Auth email/password (Name, Email, Profile Photo URL/imgbb, Password with
  uppercase + lowercase + 6+ chars), Buyer by default, Google if configured, session
  survives reload, role redirect, no email verification / forgot password.
- Exactly three roles (admin, seller, buyer); role dashboards render only allowed nav/data.
- Home: hero search to Explore with keyword in URL, Featured 6, Trending by sales,
  Featured Creators, Why Choose, at least 4 reviews, at least 2 extra sections,
  Framer Motion animation.
- Explore: backend search/filter (category, price, rating, file type)/sort
  (price low-high, high-low, recent, best selling)/pagination together via URL params.
- Product details: full info, Buy Now/Add to Cart, guest redirected to login and back,
  order summary, verified reviews CRUD by eligible buyers only.
- Become a Seller: buyer application (store name/description), status pending/approved/
  rejected; seller dashboard only after approval.
- Buyer dashboard: overview stats, purchases table + downloads, reviews, wishlist
  (optional), profile (role/status not editable).
- Seller dashboard: overview stats + monthly chart + best sellers, add product (all
  required fields, pending status, private file), my products CRUD with rejection
  reason, sales, earnings (10% commission / 90% net), reviews, profile.
- Admin dashboard: overview stats + charts, users (role/block/unblock, last-admin
  safeguard), seller applications, products moderation with rejection reason, orders
  search/filter, payments search/filter, reviews moderation with reason, coupons
  (optional).
- Payment via Stripe/SSLCommerz initiated and verified by Express backend.
- AI product recommendations through Express backend with loading + error states.
- Optional 2–5: wishlist, comparison, coupons, seller verification, update notices.
- Responsive mobile/tablet/desktop, consistent headings/buttons, equal cards,
  reload on any route must not error or bounce logged-in users to login.

## Audit of the supplied zip

| Area | Status | Finding |
| --- | --- | --- |
| Framework | Wrong | Vite SPA + React Router; requirement is Next.js App Router |
| Repository split | Wrong | Client and Express server combined in one folder/zip; separate client + server repositories required |
| Commits | Missing | No git history in zip; 20 client commits required |
| Lockfile | Wrong | `bun.lock` only, no `package-lock.json`; package name `react-example` |
| Env safety | Wrong | A real `.env` file is inside the zip (values not read); `.env.example` referenced in README but absent |
| Home sections | Done | Hero search, featured, trending, creators, why-choose, reviews, extra sections, motion |
| Explore filters/sort/pagination | Done | URL-synced, backend-driven |
| Product details + reviews | Done | Buy/cart, guest redirect, verified review CRUD |
| Auth + RBAC guards | Done | Better Auth client, role guards, reload session via `/api/me` |
| Buyer/Seller/Admin dashboards | Done | All required sub-pages present incl. charts, coupons, wishlist |
| Checkout/payment pages | Done | Success/failed/cancelled + sandbox page |
| AI finder | Done | `/ai-finder` through backend |
| Loading/error pages | Partial | Spinners/skeletons exist; no route-level loading/error boundaries (Next.js provides these) |
| README | Partial | Good feature/API docs, but no live URL, wrong stack (Vite), combined repo |
| Deployment | Missing | No live client URL; reload-route safety unproven for SPA hosting |

## Fix plan (this repository)

Rebuild the client as a standalone Next.js App Router + TypeScript + Tailwind app
reusing the audited feature set, product imagery, and the existing Express API
contract (`docs/api-contract.md`). Add `.env.example` (names only), `.gitignore`
covering `.env*`, npm `package-lock.json`, route-level `loading.tsx`/`error.tsx`/
`not-found.tsx`, and 20+ meaningful incremental commits. Server work is separate.

## Security note

The original combined zip contained a real `.env` file. Its values were never
read, copied or committed into this client repository. Because that zip was
shared, every secret that was in it (MongoDB, Better Auth, Stripe, Gemini)
should be rotated before production use.
