import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import test from "node:test";

const root = new URL("..", import.meta.url).pathname;

test("env example lists client variables without secret values", () => {
  const env = readFileSync(`${root}.env.example`, "utf8");
  for (const name of ["NEXT_PUBLIC_API_BASE_URL", "NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_IMGBB_API_KEY", "NEXT_PUBLIC_DEMO_MODE"]) {
    assert.match(env, new RegExp(`^${name}=`, "m"));
  }
  assert.doesNotMatch(env, /sk_(test|live)_|whsec_|mongodb(\+srv)?:\/\/[^<\s]+:[^<\s]+@/);
});

test("gitignore covers env files but keeps the example", () => {
  const ignore = readFileSync(`${root}.gitignore`, "utf8");
  assert.match(ignore, /^\.env$/m);
  assert.match(ignore, /^\.env\.\*$/m);
  assert.match(ignore, /^!\.env\.example$/m);
  assert.match(ignore, /^node_modules\/$/m);
  assert.match(ignore, /^\.next\/$/m);
});

test("package is an npm Next.js client", () => {
  const pkg = JSON.parse(readFileSync(`${root}package.json`, "utf8"));
  assert.equal(pkg.name, "pixelmart-client");
  assert.ok(pkg.dependencies.next);
  assert.ok(pkg.dependencies["better-auth"]);
  assert.ok(existsSync(`${root}package-lock.json`));
});

test("required routes exist", () => {
  const routes = [
    "src/app/page.tsx",
    "src/app/explore/page.tsx",
    "src/app/products/[slug]/page.tsx",
    "src/app/become-a-seller/page.tsx",
    "src/app/about/page.tsx",
    "src/app/contact/page.tsx",
    "src/app/login/page.tsx",
    "src/app/register/page.tsx",
    "src/app/privacy/page.tsx",
    "src/app/terms/page.tsx",
    "src/app/profile/page.tsx",
    "src/app/checkout/page.tsx",
    "src/app/payment/success/page.tsx",
    "src/app/payment/failed/page.tsx",
    "src/app/payment/cancelled/page.tsx",
    "src/app/unauthorized/page.tsx",
    "src/app/not-found.tsx",
    "src/app/loading.tsx",
    "src/app/error.tsx",
    "src/app/dashboard/buyer/page.tsx",
    "src/app/dashboard/buyer/purchases/page.tsx",
    "src/app/dashboard/buyer/reviews/page.tsx",
    "src/app/dashboard/buyer/profile/page.tsx",
    "src/app/dashboard/seller/page.tsx",
    "src/app/dashboard/seller/products/add/page.tsx",
    "src/app/dashboard/seller/products/page.tsx",
    "src/app/dashboard/seller/sales/page.tsx",
    "src/app/dashboard/seller/earnings/page.tsx",
    "src/app/dashboard/seller/reviews/page.tsx",
    "src/app/dashboard/seller/profile/page.tsx",
    "src/app/dashboard/admin/page.tsx",
    "src/app/dashboard/admin/users/page.tsx",
    "src/app/dashboard/admin/sellers/page.tsx",
    "src/app/dashboard/admin/products/page.tsx",
    "src/app/dashboard/admin/orders/page.tsx",
    "src/app/dashboard/admin/payments/page.tsx",
    "src/app/dashboard/admin/reviews/page.tsx",
    "src/app/dashboard/admin/coupons/page.tsx",
  ];
  for (const route of routes) assert.ok(existsSync(`${root}${route}`), route);
});

test("password rule matches requirement", () => {
  const source = readFileSync(`${root}src/features/auth.tsx`, "utf8");
  assert.match(source, /at least 6 characters/);
  assert.match(source, /one uppercase letter/);
  assert.match(source, /one lowercase letter/);
});
