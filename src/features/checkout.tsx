"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Lock, ShieldCheck, Trash2, XCircle } from "lucide-react";
import { apiFetch, DEMO_MODE, formatCurrency } from "@/lib/api";
import type { OrderDTO } from "@/lib/types";
import { useAuth } from "@/contexts/auth";
import { useCart } from "@/contexts/cart";
import { useToast } from "@/contexts/toast";
import { EmptyState, PageLoader, SafeImage } from "@/components/ui";

export function CheckoutPage() {
  const { items, subtotal, regularSubtotal, removeFromCart } = useCart();
  const { user, capabilities } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number; discountLabel: string } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"coupon" | "checkout" | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const couponDiscount = appliedCoupon?.discountAmount || 0;
  const total = Math.max(0, subtotal - couponDiscount);

  async function onApplyCoupon(event: FormEvent) {
    event.preventDefault();
    if (!couponInput.trim()) return;
    setBusy("coupon");
    setCouponError(null);
    try {
      if (DEMO_MODE) throw new Error("Coupons are validated by the server and are unavailable in demo preview mode.");
      const res = await apiFetch<{ valid: boolean; code: string; discountAmount: number; discountLabel: string }>("/api/payments/validate-coupon", {
        method: "POST",
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      setAppliedCoupon({ code: res.code, discountAmount: res.discountAmount, discountLabel: res.discountLabel });
      toast.success(`Coupon ${res.code} applied (${res.discountLabel}).`);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err instanceof Error ? err.message : "Invalid coupon code.");
    } finally {
      setBusy(null);
    }
  }

  async function onCheckout() {
    setBusy("checkout");
    setCheckoutError(null);
    try {
      if (DEMO_MODE) throw new Error("Checkout is disabled in demo preview mode. Connect the PixelMart server to test real payment.");
      const res = await apiFetch<{ checkoutUrl: string; sessionId: string; orderId: string; orderNumber: string; mode?: "stripe" | "sandbox" }>(
        "/api/payments/create-checkout-session",
        {
          method: "POST",
          body: JSON.stringify({ productIds: items.map((i) => i.productId), couponCode: appliedCoupon?.code ?? null }),
        },
      );
      if (!res.checkoutUrl) throw new Error("Payment gateway did not return a checkout URL.");
      if (res.checkoutUrl.startsWith("/")) router.push(res.checkoutUrl);
      else window.location.href = res.checkoutUrl;
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Unable to start checkout.");
      setBusy(null);
    }
  }

  if (!items.length) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState title="Your checkout cart is empty" message="Add digital products from the marketplace before proceeding to checkout." action={<Link href="/explore" className="btn-primary mt-2">Explore Products</Link>} />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="section-title">Secure Checkout</h1>
      <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
        <ShieldCheck className="h-4 w-4 text-emerald-600" />
        Payment is initiated and verified by the PixelMart server before downloads unlock for <strong className="text-slate-900">{user?.email}</strong>.
      </p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card divide-y divide-slate-100">
          {items.map((item) => (
            <div key={item.productId} className="flex gap-4 p-5">
              <SafeImage src={item.thumbnailUrl} alt={item.title} className="h-20 w-28 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <Link href={`/products/${item.slug}`} className="font-bold text-slate-900 hover:text-indigo-700">
                  {item.title}
                </Link>
                <p className="mt-0.5 text-sm text-slate-500">{item.sellerName} · {item.fileType} · Instant download</p>
                <p className="mt-2 font-extrabold text-slate-900">
                  {formatCurrency(item.unitPrice)}
                  {item.regularPrice > item.unitPrice ? <span className="ml-2 text-sm font-medium text-slate-500 line-through">{formatCurrency(item.regularPrice)}</span> : null}
                </p>
              </div>
              <button type="button" aria-label={`Remove ${item.title}`} onClick={() => removeFromCart(item.productId)} className="self-start rounded-lg p-2 text-red-600 hover:bg-red-50">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <aside className="card h-fit p-6">
          <h2 className="text-lg font-extrabold text-slate-900">Order Summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-600">Subtotal</dt><dd className="font-semibold">{formatCurrency(regularSubtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-600">Product discount</dt><dd className="font-semibold text-emerald-600">−{formatCurrency(regularSubtotal - subtotal)}</dd></div>
            {appliedCoupon ? (
              <div className="flex justify-between"><dt className="text-slate-600">Coupon {appliedCoupon.code}</dt><dd className="font-semibold text-emerald-600">−{formatCurrency(couponDiscount)}</dd></div>
            ) : null}
            <div className="flex justify-between border-t border-slate-100 pt-3 text-lg font-extrabold"><dt>Final amount</dt><dd>{formatCurrency(total)}</dd></div>
          </dl>

          <form onSubmit={onApplyCoupon} className="mt-5 flex gap-2">
            <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Coupon code" aria-label="Coupon code" className="input min-w-0 flex-1 uppercase" />
            <button type="submit" disabled={busy === "coupon"} className="btn-ghost shrink-0">
              {busy === "coupon" ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Apply
            </button>
          </form>
          {couponError ? <p className="mt-2 text-sm font-medium text-red-600" role="alert">{couponError}</p> : null}
          {appliedCoupon ? <p className="mt-2 text-sm font-medium text-emerald-700">Coupon {appliedCoupon.code} applied — {appliedCoupon.discountLabel}.</p> : null}

          {checkoutError ? <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">{checkoutError}</p> : null}
          <button type="button" onClick={onCheckout} disabled={busy === "checkout"} className="btn-primary mt-5 w-full py-3.5">
            {busy === "checkout" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            {capabilities.stripeConfigured ? "Pay Securely with Stripe" : "Continue to Secure Payment"}
          </button>
          <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
            Prices and coupons are recalculated on the server. Downloads unlock only after verified payment.
          </p>
        </aside>
      </div>
    </section>
  );
}

function PaymentSuccessInner() {
  const searchParams = useSearchParams();
  const { clearCart } = useCart();
  const sessionId = searchParams.get("session_id");
  const [order, setOrder] = useState<OrderDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      setError("Missing payment verification session identifier.");
      setVerifying(false);
      return;
    }
    let active = true;
    apiFetch<{ verified: boolean; order: OrderDTO }>("/api/payments/verify-session", {
      method: "POST",
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => {
        if (!active) return;
        setOrder(res.order);
        clearCart();
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Payment could not be verified.");
      })
      .finally(() => {
        if (active) setVerifying(false);
      });
    return () => {
      active = false;
    };
  }, [sessionId, clearCart]);

  if (verifying) return <PageLoader label="Verifying payment with the server…" />;
  if (error || !order) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <XCircle className="mx-auto h-12 w-12 text-red-500" />
        <h1 className="mt-4 text-3xl font-extrabold text-slate-900">Payment Verification Failed</h1>
        <p className="mt-2 text-slate-600">{error || "Unable to verify this transaction."}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/checkout" className="btn-primary">Return to Checkout</Link>
          <Link href="/dashboard/buyer/purchases" className="btn-ghost">Check My Orders</Link>
        </div>
      </section>
    );
  }
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="card p-8 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-emerald-700">Server-verified payment</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Order {order.orderNumber} confirmed</h1>
        <p className="mt-2 text-slate-600">
          {order.items.length} product{order.items.length === 1 ? "" : "s"} · {formatCurrency(order.totalAmount)} · Downloads are ready in your dashboard.
        </p>
        <ul className="mt-6 space-y-2 text-left">
          {order.items.map((item) => (
            <li key={item.productId} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm">
              <span className="font-semibold text-slate-900">{item.title}</span>
              <span className="text-slate-500">{item.fileType}</span>
            </li>
          ))}
        </ul>
        <Link href="/dashboard/buyer/purchases" className="btn-primary mt-7 w-full py-3">
          Download My Products
        </Link>
      </div>
    </section>
  );
}

export function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PageLoader label="Verifying payment…" />}>
      <PaymentSuccessInner />
    </Suspense>
  );
}

function PaymentResult({ kind }: { kind: "failed" | "cancelled" }) {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (kind !== "cancelled" || !orderId || DEMO_MODE) return;
    apiFetch("/api/payments/cancel-order", { method: "POST", body: JSON.stringify({ orderId }) }).catch(() => {});
  }, [kind, orderId]);

  return (
    <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <XCircle className="mx-auto h-12 w-12 text-red-500" />
      <h1 className="mt-4 text-3xl font-extrabold text-slate-900">{kind === "failed" ? "Payment Failed" : "Payment Cancelled"}</h1>
      <p className="mt-2 text-slate-600">
        {kind === "failed"
          ? "Your payment could not be completed and no download was unlocked. You can retry checkout safely."
          : "You cancelled the payment. Your cart is unchanged and no charge was verified."}
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/checkout" className="btn-primary">Return to Checkout</Link>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            toast.success("Support contact: support@pixelmart.example");
            setBusy(false);
          }}
          className="btn-ghost"
        >
          Contact Support
        </button>
      </div>
    </section>
  );
}

export function PaymentFailedPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <PaymentResult kind="failed" />
    </Suspense>
  );
}

export function PaymentCancelledPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <PaymentResult kind="cancelled" />
    </Suspense>
  );
}
