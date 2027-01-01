# PixelMart Client → Server API Contract

Base URL: `NEXT_PUBLIC_API_BASE_URL` (separate Express server, no trailing slash).
All requests send `credentials: "include"` so the Better Auth session cookie is
verified by the server on every protected route. The server must allow the client
origin in CORS (with credentials) and in Better Auth trusted origins, and must set
the session cookie so it survives reload on the client domain.

Errors return JSON `{ "error": "Exact message", "code": "OPTIONAL_CODE" }` with a
correct HTTP status (400 validation, 401 missing/expired session, 403 wrong role
or blocked account, 404 missing resource). The client shows `error` verbatim.

## Auth (Better Auth on Express)

- `POST /api/auth/sign-up/email` — `{ name, email, password, image? }`, new user role `buyer`
- `POST /api/auth/sign-in/email` — `{ email, password }`
- `POST /api/auth/sign-in/social` — `{ provider: "google", callbackURL }` when Google is configured
- `POST /api/auth/sign-out`
- `GET /api/me` — `{ user: UserProfile | null, capabilities: { databaseConfigured, googleAuthEnabled, stripeConfigured, paymentMode, aiConfigured } }`

Server verification (Challenge 4): `verifyToken` resolves the Better Auth session,
loads the user from MongoDB by session user ID (never trusting client-supplied IDs
or roles), rejects blocked users with 403, then `verifyBuyer` / `verifySeller` /
`verifyAdmin` plus ownership checks guard each route.

## Public

- `GET /api/public/home` — `{ featuredProducts[6], trendingProducts, recentProducts, featuredCreators, reviews[4+], categories, stats }`
- `GET /api/public/categories` — `CategoryDTO[]`
- `GET /api/public/products?search&category&minPrice&maxPrice&minRating&fileType&sort&page&pageSize`
  — approved only; sort: `price-asc | price-desc | recent | best-selling`;
  returns `{ items, totalCount, currentPage, totalPages, pageSize, fileTypes }`
- `GET /api/public/products/:slugOrId` — `{ product, reviews, relatedProducts, viewerContext: { hasPurchased, canReview, userReview } }`
- `GET /api/public/sellers/:sellerId` — `{ seller, products }` (approved only)
- `POST /api/public/contact` — `{ name, email, subject, message }`
- `POST /api/ai/recommendations` — `{ query }` → `{ query, summary, recommendations: [{ product, matchReason, fitScoreLabel }] }`
  (AI key stays in server env; recommendations grounded in approved products only)
- `POST /api/uploads/image` — multipart `image` → `{ url }` (fallback when no imgbb key)

## Buyer (`verifyToken` + buyer capability)

- `GET /api/buyer/overview` — `{ stats, recentPurchases, recentDownloads }`
- `GET /api/buyer/purchases?page&pageSize` — paginated orders (own only)
- `GET /api/buyer/downloads/:productId` — private file stream, verified purchasers only
- `GET /api/buyer/reviews` · `POST /api/buyer/reviews/:productId` · `PATCH|DELETE /api/buyer/reviews/:reviewId`
  (one review per purchased product; sellers cannot review their own products)
- `GET /api/buyer/wishlist` · `POST /api/buyer/wishlist/:productId` — `{ saved, wishlist }`, no duplicates
- `PATCH /api/buyer/profile` — `{ name, image, phone, bio }` (role/status not editable)
- `GET|POST /api/buyer/seller-application` — `{ application }`, status pending/approved/rejected

## Seller (`verifySeller`, own data only)

- `GET /api/seller/overview` — `{ stats, monthlyChart, bestSellingProducts }` (aggregation)
- `GET /api/seller/products?page&pageSize` · `POST /api/seller/products` (multipart: `data` JSON + `digitalFile`, starts `pending`, file stored privately with storage key in MongoDB)
- `PATCH|DELETE /api/seller/products/:id` — important updates return to `pending`
- `GET /api/seller/sales?page&pageSize` — order items with gross, 10% commission, 90% net
- `GET /api/seller/earnings` — `{ totalGrossSales, platformCommission, estimatedNetEarnings, history }`
- `GET /api/seller/reviews`
- `PATCH /api/seller/profile` — `{ name, image, phone, bio, storeName, storeBio }`

## Admin (`verifyAdmin`)

- `GET /api/admin/overview` — `{ stats, monthlyRevenueChart, userRegistrationsChart, categoryDistribution }` (aggregation)
- `GET /api/admin/users?page&pageSize&search` · `PATCH /api/admin/users/:userId` — `{ role?, isBlocked? }`, last active admin protected
- `GET /api/admin/seller-applications` · `PATCH /api/admin/seller-applications/:id` — `{ status, adminNote }`, approval sets role `seller`
- `GET /api/admin/products?page&pageSize&status` · `PATCH /api/admin/products/:id/status` — `{ status, rejectionReason }` (reason required on reject) · `DELETE /api/admin/products/:id`
- `GET /api/admin/orders?page&pageSize&search&status` — admins cannot mark unverified orders paid
- `GET /api/admin/payments?page&pageSize&search&status` — no sensitive card data
- `GET /api/admin/reviews` · `PATCH /api/admin/reviews/:id/moderate` — `{ isRemoved, moderationReason }` (reason required)
- `GET|POST /api/admin/coupons` · `PATCH|DELETE /api/admin/coupons/:id`

## Payments (initiated and verified by Express)

- `POST /api/payments/validate-coupon` — `{ code, subtotal }` → `{ valid, code, discountAmount, discountLabel }`
- `POST /api/payments/create-checkout-session` — `{ productIds, couponCode }` → `{ checkoutUrl, sessionId, orderId, orderNumber, mode }`
  (server recalculates prices; client totals are display-only)
- `POST /api/payments/verify-session` — `{ sessionId }` → `{ verified, order }`
- `POST /api/payments/cancel-order` — `{ orderId }`
- `POST /api/payments/webhook` — Stripe raw-body signature verified, idempotent fulfillment

## Demo mode

`NEXT_PUBLIC_DEMO_MODE=true` renders labelled sample data for local design preview
only (banner shown, checkout/submission disabled). It must be `false` in the
submitted deployment; all statistics and charts then come from MongoDB aggregation.

## Deployment alignment (server repo)

- Server runs on `PORT=5000` locally, so the client default
  `NEXT_PUBLIC_API_BASE_URL=http://localhost:5000` matches out of the box.
- On the server, set `CLIENT_URLS` and `APP_URL` to this client's exact origin
  (local `http://localhost:3000`, production the deployed client URL), and
  `SERVER_URL` / `BETTER_AUTH_URL` to the server's public origin.
- Admin account: the server grants admin to the account created with its
  `ADMIN_EMAIL`, or via its `promote-admin` script. Credentials are a submission
  item for the owner and are never committed in either repository.
