# PixelMart — Digital Product Marketplace (Client)

**Assignment:** Assignment-10_CAT_0006

PixelMart is a multi-vendor digital product marketplace where independent creators
publish UI kits, design systems, website templates, 3D icon packs, typography and
developer code starters, and buyers discover, purchase and securely download them.

This repository is the **client only** (Next.js App Router). The Express + MongoDB
server lives in its own separate repository.

- **Live URL:** _Add the deployed client URL here after deployment._
- **Server repository:** _Add the server GitHub repository link here._
- **Demo admin login:** `admin@pixelmart.demo` / `PixelMartAdmin1` (demo account only — create it as described below; change before any real use)

## Key features

- Public storefront: hero search to Explore, Featured 6, Trending by sales,
  Featured Creators, Why Choose PixelMart, verified reviews, Recently Added,
  How It Works and Become a Seller sections, Framer Motion animation.
- Explore with backend search, category / price / rating / file-type filters,
  sorting (price low-high, high-low, recently added, best selling) and pagination,
  all synced to URL query parameters.
- Product details with preview gallery, Buy Now / Add to Cart, guest login redirect
  back to the intended flow, order summary, verified review create/update/delete.
- Better Auth email/password registration (name, email, profile photo URL or
  imgbb upload, password with uppercase + lowercase + 6+ characters), Buyer role by
  default, Google login when the server enables it, session survives reload.
- Exactly three roles — Buyer, Seller, Admin — with role-specific dashboards.
- Become a Seller application with pending/approved/rejected status.
- Buyer dashboard: overview stats, purchases with private downloads, reviews,
  wishlist, profile.
- Seller Studio: overview with monthly chart, add product (pending moderation,
  private file), my products with rejection reasons, sales, earnings
  (10% commission / 90% net), reviews, seller profile.
- Admin Console: overview charts, user role/block management, seller applications,
  product moderation with rejection reason, orders, payments, review moderation,
  coupons.
- Checkout with server-validated coupons; payment initiated and verified by the
  Express backend (Stripe/SSLCommerz); success/failed/cancelled pages.
- AI Product Finder through the Express backend with loading and error states.
- Loading, error, unauthorized and not-found pages; responsive mobile/tablet/desktop.

## Tech stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS
- Better Auth client (session verified by the Express server)
- Framer Motion, Recharts, Lucide React, Zod

## npm packages used

`next`, `react`, `react-dom`, `better-auth`, `framer-motion`, `recharts`,
`lucide-react`, `zod`, `tailwindcss`, `@tailwindcss/postcss`, `typescript`,
`eslint`, `eslint-config-next`

## Environment variables

Copy `.env.example` to `.env.local` and fill in values. No secret keys belong in
the client; MongoDB, Stripe and AI keys stay on the server.

| Variable | Where the value comes from |
| --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Base URL of the separate PixelMart Express server (local or deployed), no trailing slash |
| `NEXT_PUBLIC_SITE_URL` | Public URL of this client (local or deployed) |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Optional public imgbb upload key from your imgbb account; leave empty to use image URLs / server upload |
| `NEXT_PUBLIC_DEMO_MODE` | `false` for submission; `true` only for local design preview with labelled sample data |

## Run locally (Windows / npm)

```bash
npm install
copy .env.example .env.local
npm run dev
```

Open http://localhost:3000. The Express server must be running and
`NEXT_PUBLIC_API_BASE_URL` must point to it. The server must allow this client's
origin in CORS and Better Auth trusted origins.

## Scripts

```bash
npm run dev        # development server
npm run build      # production build
npm run start      # production server
npm run lint       # ESLint
npm run typecheck  # TypeScript check
npm test           # unit tests
```

## API contract

See [docs/api-contract.md](docs/api-contract.md) for every endpoint this client
calls, including how Better Auth sessions are verified by the Express backend.

## Go live in about 5 minutes (only MongoDB URL needed)

Everything else is ready. The one required value is a MongoDB connection string.

1. **Server env** (server repository `.env` / hosting dashboard):
   - `MONGODB_URI = <your MongoDB Atlas connection string>`
   - `MONGODB_DB_NAME = pixelmart`
   - `BETTER_AUTH_SECRET = <random 32+ character secret>`
   - `ADMIN_EMAIL = admin@pixelmart.demo`
   - `CLIENT_URLS = <deployed client origin>` and `APP_URL = <deployed client origin>`
   - `SERVER_URL = <deployed server origin>` and `BETTER_AUTH_URL = <deployed server origin>`
   - Optional: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GEMINI_API_KEY`,
     `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `IMGBB_API_KEY`
2. **Seed the demo catalogue** on the server (explicit opt-in, empty database):
   `npm run seed:demo`
3. **Client env** (this repository `.env.local` / hosting dashboard):
   - `NEXT_PUBLIC_API_BASE_URL = <deployed server origin>`
   - `NEXT_PUBLIC_SITE_URL = <deployed client origin>`
   - `NEXT_PUBLIC_DEMO_MODE = false`
4. **Create the demo accounts** on the live client (Register page). The server
   seed creates catalogue data only, so these three accounts are registered once:
   - Admin: `admin@pixelmart.demo` / `PixelMartAdmin1` — receives Admin role
     because it matches the server `ADMIN_EMAIL`.
   - Seller: `seller@pixelmart.demo` / `PixelMartSeller1` — register, submit the
     Become a Seller application, then approve it from the Admin Console
     (or change the role in Admin → Users).
   - Buyer: `buyer@pixelmart.demo` / `PixelMartBuyer1` — register and use as-is.
5. **Submit:** live client link, client repository, server repository, and the
   demo admin email/password above.

Deploy order: server first (note its public URL), then client with
`NEXT_PUBLIC_API_BASE_URL` pointing at the server, then set the server
`CLIENT_URLS`/`APP_URL` to the client origin and restart the server.
