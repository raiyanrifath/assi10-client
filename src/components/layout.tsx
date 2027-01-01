"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LayoutDashboard, LogOut, Menu, ShoppingCart, Sparkles, Trash2, X } from "lucide-react";
import { DEMO_MODE, formatCurrency } from "@/lib/api";
import { dashboardPath, useAuth } from "@/contexts/auth";
import { useCart } from "@/contexts/cart";
import { useToast } from "@/contexts/toast";
import { Avatar, SafeImage } from "./ui";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="PixelMart home">
      <span className="grid h-9 w-9 grid-cols-2 gap-0.5 rounded-lg bg-indigo-600 p-1.5" aria-hidden="true">
        <span className="rounded-[3px] bg-white" />
        <span className="rounded-[3px] bg-amber-400" />
        <span className="rounded-[3px] bg-amber-400" />
        <span className="rounded-[3px] bg-white" />
      </span>
      <span className="text-xl font-extrabold tracking-tight text-slate-900">
        Pixel<span className="text-indigo-600">Mart</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const { user, isLoading, signOut } = useAuth();
  const { items, setDrawerOpen } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: "/", label: "Home" },
    { href: "/explore", label: "Explore Products" },
    { href: "/become-a-seller", label: "Become a Seller" },
    { href: "/ai-finder", label: "AI Finder" },
  ];

  async function onLogout() {
    await signOut();
    toast.success("Logged out successfully.");
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      {DEMO_MODE ? (
        <p className="bg-amber-400 px-4 py-1 text-center text-xs font-bold text-slate-900">
          Demo preview mode — sample data only, set NEXT_PUBLIC_DEMO_MODE=false for production.
        </p>
      ) : null}
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition hover:bg-indigo-50 hover:text-indigo-700 ${
                pathname === link.href ? "text-indigo-700" : "text-slate-700"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={() => setDrawerOpen(true)} className="btn-ghost relative px-3" aria-label={`Open cart, ${items.length} items`}>
            <ShoppingCart className="h-5 w-5" />
            {items.length ? (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-xs font-bold text-slate-900">
                {items.length}
              </span>
            ) : null}
          </button>
          {!isLoading && user ? (
            <>
              <Link href={dashboardPath(user.role)} className="btn-primary hidden sm:inline-flex">
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
              <Link href="/profile" className="hidden items-center gap-2 rounded-lg px-2 py-1 hover:bg-slate-100 md:flex">
                <Avatar name={user.name} image={user.image} size="h-8 w-8" />
                <span className="max-w-28 truncate text-sm font-semibold text-slate-800">{user.name}</span>
              </Link>
              <button type="button" onClick={onLogout} className="btn-ghost hidden sm:inline-flex">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </>
          ) : !isLoading ? (
            <>
              <Link href="/login" className="btn-ghost hidden sm:inline-flex">
                Login
              </Link>
              <Link href="/register" className="btn-primary hidden sm:inline-flex">
                Register
              </Link>
            </>
          ) : null}
          <button type="button" className="btn-ghost px-3 lg:hidden" aria-label="Toggle menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {menuOpen ? (
        <nav className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 font-semibold text-slate-800 hover:bg-indigo-50">
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href={dashboardPath(user.role)} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 font-semibold text-slate-800 hover:bg-indigo-50">
                  Dashboard ({user.role})
                </Link>
                <Link href="/profile" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 font-semibold text-slate-800 hover:bg-indigo-50">
                  Profile
                </Link>
                <button type="button" onClick={onLogout} className="rounded-lg px-3 py-2.5 text-left font-semibold text-red-600 hover:bg-red-50">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 font-semibold text-slate-800 hover:bg-indigo-50">
                  Login
                </Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 font-semibold text-slate-800 hover:bg-indigo-50">
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="[&_span]:!text-white">
            <Logo />
          </div>
          <p className="mt-4 text-sm leading-relaxed">
            PixelMart is a multi-vendor marketplace for UI kits, design systems, templates, icons and code starters — buy once, download instantly.
          </p>
        </div>
        <nav aria-label="Quick links">
          <h3 className="font-bold text-white">Quick Links</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="hover:text-amber-400" href="/">Home</Link></li>
            <li><Link className="hover:text-amber-400" href="/explore">Explore Products</Link></li>
            <li><Link className="hover:text-amber-400" href="/become-a-seller">Become a Seller</Link></li>
            <li><Link className="hover:text-amber-400" href="/ai-finder">AI Product Finder</Link></li>
            <li><Link className="hover:text-amber-400" href="/about">About</Link></li>
            <li><Link className="hover:text-amber-400" href="/contact">Contact</Link></li>
          </ul>
        </nav>
        <div>
          <h3 className="font-bold text-white">Contact</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>Sylhet, Bangladesh</li>
            <li><a className="hover:text-amber-400" href="mailto:support@pixelmart.example">support@pixelmart.example</a></li>
            <li>Support replies within 2 business days</li>
          </ul>
          <div className="mt-4 flex gap-2">
            {[
              { label: "X", href: "https://x.com" },
              { label: "GitHub", href: "https://github.com" },
              { label: "LinkedIn", href: "https://linkedin.com" },
              { label: "YouTube", href: "https://youtube.com" },
            ].map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={`PixelMart on ${s.label}`} className="rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-600">
                {s.label}
              </a>
            ))}
          </div>
        </div>
        <nav aria-label="Legal">
          <h3 className="font-bold text-white">Legal</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="hover:text-amber-400" href="/privacy">Privacy Policy</Link></li>
            <li><Link className="hover:text-amber-400" href="/terms">Terms &amp; Conditions</Link></li>
          </ul>
          <p className="mt-6 flex items-center gap-2 text-sm">
            <Sparkles className="h-4 w-4 text-amber-400" /> Secure checkout, instant downloads.
          </p>
        </nav>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-sm">
        © {new Date().getFullYear()} PixelMart. All rights reserved.
      </div>
    </footer>
  );
}

export function CartDrawer() {
  const { items, subtotal, regularSubtotal, removeFromCart, drawerOpen, setDrawerOpen } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  if (!drawerOpen) return null;
  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <button type="button" aria-label="Close cart" className="absolute inset-0 bg-slate-950/50" onClick={() => setDrawerOpen(false)} />
      <aside className="absolute right-0 top-0 flex h-full w-[min(92vw,400px)] flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-bold text-slate-900">Your Cart ({items.length})</h2>
          <button type="button" aria-label="Close" onClick={() => setDrawerOpen(false)} className="btn-ghost px-2">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-600">Your cart is empty. Explore products and add something you like.</p>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-3">
                  <SafeImage src={item.thumbnailUrl} alt={item.title} className="h-16 w-20 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${item.slug}`} onClick={() => setDrawerOpen(false)} className="line-clamp-2 text-sm font-bold text-slate-900 hover:text-indigo-700">
                      {item.title}
                    </Link>
                    <p className="text-xs text-slate-500">{item.sellerName} · {item.fileType}</p>
                    <p className="mt-1 font-bold text-slate-900">{formatCurrency(item.unitPrice)}</p>
                  </div>
                  <button type="button" aria-label={`Remove ${item.title}`} onClick={() => removeFromCart(item.productId)} className="self-start rounded-lg p-1.5 text-red-600 hover:bg-red-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {items.length ? (
          <div className="border-t border-slate-200 px-5 py-4">
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-slate-600">Subtotal</dt><dd className="font-semibold">{formatCurrency(regularSubtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-600">Discount</dt><dd className="font-semibold text-emerald-600">−{formatCurrency(regularSubtotal - subtotal)}</dd></div>
              <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{formatCurrency(subtotal)}</dd></div>
            </dl>
            <button
              type="button"
              className="btn-primary mt-4 w-full py-3"
              onClick={() => {
                setDrawerOpen(false);
                router.push(user ? "/checkout" : "/login?next=/checkout");
              }}
            >
              {user ? "Proceed to Checkout" : "Login to Checkout"}
            </button>
          </div>
        ) : null}
      </aside>
    </div>
  );
}

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f7fb]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
