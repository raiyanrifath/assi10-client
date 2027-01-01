"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Download, Heart, Loader2, Star, Trash2, Upload } from "lucide-react";
import { API_BASE, apiFetch, DEMO_MODE, formatCurrency, formatDate, uploadImageFile } from "@/lib/api";
import { demoOrders, demoOverviewBuyer } from "@/lib/demo-dashboard";
import type { OrderDTO, PaginatedResponse, ProductDTO, ReviewDTO } from "@/lib/types";
import { useAuth } from "@/contexts/auth";
import { useToast } from "@/contexts/toast";
import { ProductCard } from "@/components/product-card";
import { Avatar, EmptyState, Field, PageLoader, PaginationBar, SafeImage, Stars, StatCard, StatusLabel } from "@/components/ui";

interface BuyerOverviewData {
  stats: { totalPurchases: number; totalSpent: number; downloadableProducts: number; totalReviews: number; wishlistCount: number };
  recentPurchases: OrderDTO[];
  recentDownloads: { orderNumber: string; productId: string; productSlug?: string; title: string; thumbnailUrl: string; fileType: string; fileSize: string; downloadedAt: string }[];
}

export function BuyerOverviewPage() {
  const [data, setData] = useState<BuyerOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (DEMO_MODE) {
      setData(demoOverviewBuyer);
      return;
    }
    apiFetch<BuyerOverviewData>("/api/buyer/overview").then(setData).catch((err) => setError(err instanceof Error ? err.message : "Overview could not be loaded."));
  }, []);
  if (error) return <EmptyState title="Overview could not be loaded" message={error} />;
  if (!data) return <PageLoader label="Loading your dashboard…" />;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total purchases" value={data.stats.totalPurchases} />
        <StatCard label="Total spent" value={formatCurrency(data.stats.totalSpent)} />
        <StatCard label="Downloadable products" value={data.stats.downloadableProducts} />
        <StatCard label="Reviews written" value={data.stats.totalReviews} />
        <StatCard label="Wishlist items" value={data.stats.wishlistCount} />
      </div>
      <section className="card p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-slate-900">Recent purchases</h2>
          <Link href="/dashboard/buyer/purchases" className="text-sm font-bold text-indigo-700 hover:underline">View all</Link>
        </div>
        {data.recentPurchases.length ? (
          <ul className="mt-4 divide-y divide-slate-100">
            {data.recentPurchases.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                <span className="font-bold text-slate-900">{order.orderNumber}</span>
                <span className="text-slate-500">{formatDate(order.createdAt)}</span>
                <span className="text-slate-600">{order.items.map((i) => i.title).join(", ")}</span>
                <span className="ml-auto font-bold">{formatCurrency(order.totalAmount)}</span>
                <StatusLabel status={order.paymentStatus} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-slate-600">No purchases yet. <Link href="/explore" className="font-bold text-indigo-700 hover:underline">Explore products</Link></p>
        )}
      </section>
      <section className="card p-6">
        <h2 className="text-lg font-extrabold text-slate-900">Recently accessed downloads</h2>
        {data.recentDownloads.length ? (
          <ul className="mt-4 space-y-3">
            {data.recentDownloads.map((item) => (
              <li key={`${item.orderNumber}-${item.productId}`} className="flex items-center gap-3 text-sm">
                <SafeImage src={item.thumbnailUrl} alt={item.title} className="h-12 w-16 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.orderNumber} · {item.fileType} · {item.fileSize} · {formatDate(item.downloadedAt)}</p>
                </div>
                <a href={`${API_BASE}/api/buyer/downloads/${item.productId}`} className="btn-ghost px-3">
                  <Download className="h-4 w-4" /> Download
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-slate-600">Downloads you open will appear here.</p>
        )}
      </section>
    </div>
  );
}

export function BuyerPurchasesPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedResponse<OrderDTO> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<OrderDTO | null>(null);

  useEffect(() => {
    if (DEMO_MODE) {
      setData({ items: demoOrders, totalCount: demoOrders.length, currentPage: 1, totalPages: 1, pageSize: 6 });
      return;
    }
    apiFetch<PaginatedResponse<OrderDTO>>(`/api/buyer/purchases?page=${page}&pageSize=6`)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Purchases could not be loaded."));
  }, [page]);

  if (error) return <EmptyState title="Purchases could not be loaded" message={error} />;
  if (!data) return <PageLoader label="Loading purchases…" />;
  return (
    <div>
      {data.items.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Order ID</th><th>Purchase Date</th><th>Products</th><th>Total</th><th>Payment</th><th>Order Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {data.items.map((order) => (
                <tr key={order.id}>
                  <td className="font-bold text-slate-900">{order.orderNumber}</td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>{order.items.map((i) => i.title).join(", ")}</td>
                  <td className="font-semibold">{formatCurrency(order.totalAmount)}</td>
                  <td><StatusLabel status={order.paymentStatus} /></td>
                  <td><StatusLabel status={order.paymentStatus === "paid" ? "approved" : order.paymentStatus} /></td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => setSelected(order)} className="btn-ghost px-3 py-1.5">Details</button>
                      {order.paymentStatus === "paid"
                        ? order.items.map((item) => (
                            <a key={item.productId} href={`${API_BASE}/api/buyer/downloads/${item.productId}`} className="btn-primary px-3 py-1.5">
                              <Download className="h-3.5 w-3.5" /> {item.fileType}
                            </a>
                          ))
                        : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No purchases yet" message="Products you buy will appear here with private download links." action={<Link href="/explore" className="btn-primary mt-2">Explore Products</Link>} />
      )}
      <PaginationBar page={page} totalPages={data.totalPages} totalCount={data.totalCount} onPage={setPage} />
      {selected ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-label="Order details">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-extrabold text-slate-900">Order {selected.orderNumber}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Date</dt><dd className="font-semibold">{formatDate(selected.createdAt)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Transaction</dt><dd className="font-semibold">{selected.transactionId || selected.stripeSessionId || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="font-semibold">{formatCurrency(selected.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Discount</dt><dd className="font-semibold text-emerald-600">−{formatCurrency(selected.discountAmount)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Total paid</dt><dd className="font-bold">{formatCurrency(selected.totalAmount)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Payment status</dt><dd><StatusLabel status={selected.paymentStatus} /></dd></div>
            </dl>
            <ul className="mt-4 space-y-2">
              {selected.items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 text-sm">
                  <SafeImage src={item.thumbnailUrl} alt={item.title} className="h-10 w-14 rounded-lg object-cover" />
                  <span className="flex-1 font-semibold text-slate-900">{item.title}</span>
                  <span>{formatCurrency(item.unitPrice)}</span>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => setSelected(null)} className="btn-primary mt-6 w-full">Close</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<ReviewDTO[] | null>(null);
  const [editing, setEditing] = useState<ReviewDTO | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const load = useCallback(() => {
    if (DEMO_MODE) {
      setReviews([]);
      return;
    }
    apiFetch<ReviewDTO[]>("/api/buyer/reviews").then(setReviews).catch(() => setReviews([]));
  }, []);
  useEffect(load, [load]);

  async function onSave(event: FormEvent) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      await apiFetch(`/api/buyer/reviews/${editing.id}`, { method: "PATCH", body: JSON.stringify({ rating, comment: comment.trim() }) });
      toast.success("Review updated.");
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Review could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(review: ReviewDTO) {
    setBusy(true);
    try {
      await apiFetch(`/api/buyer/reviews/${review.id}`, { method: "DELETE" });
      toast.success("Review deleted.");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Review could not be deleted.");
    } finally {
      setBusy(false);
    }
  }

  if (!reviews) return <PageLoader label="Loading reviews…" />;
  return (
    <div className="space-y-4">
      {reviews.length ? (
        reviews.map((review) => (
          <article key={review.id} className="card p-5">
            <div className="flex flex-wrap items-center gap-3">
              {review.productThumbnail ? <SafeImage src={review.productThumbnail} alt={review.productTitle || "Product"} className="h-12 w-16 rounded-lg object-cover" /> : null}
              <div className="min-w-0 flex-1">
                {review.productSlug ? (
                  <Link href={`/products/${review.productSlug}`} className="font-bold text-slate-900 hover:text-indigo-700">{review.productTitle}</Link>
                ) : (
                  <p className="font-bold text-slate-900">{review.productTitle}</p>
                )}
                <p className="text-xs text-slate-500">{formatDate(review.createdAt)}</p>
              </div>
              <Stars rating={review.rating} />
            </div>
            <p className="mt-3 text-slate-700">{review.comment}</p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setEditing(review);
                  setRating(review.rating);
                  setComment(review.comment);
                }}
              >
                Edit
              </button>
              <button type="button" disabled={busy} className="btn-ghost text-red-600" onClick={() => void onDelete(review)}>
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          </article>
        ))
      ) : (
        <EmptyState title="No reviews yet" message="Buy a product, then review it from the product page or here after purchase." action={<Link href="/dashboard/buyer/purchases" className="btn-primary mt-2">My Purchases</Link>} />
      )}
      {editing ? (
        <form onSubmit={onSave} className="card space-y-4 p-6">
          <h2 className="font-extrabold text-slate-900">Edit review for {editing.productTitle}</h2>
          <div className="flex gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} stars`} onClick={() => setRating(n)}>
                <Star className={`h-7 w-7 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
              </button>
            ))}
          </div>
          <textarea className="input min-h-28" value={comment} onChange={(e) => setComment(e.target.value)} required aria-label="Review comment" />
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="btn-primary">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save Review</button>
            <button type="button" onClick={() => setEditing(null)} className="btn-ghost">Cancel</button>
          </div>
        </form>
      ) : null}
    </div>
  );
}

export function BuyerWishlistPage() {
  const [products, setProducts] = useState<ProductDTO[] | null>(null);
  useEffect(() => {
    if (DEMO_MODE) {
      setProducts([]);
      return;
    }
    apiFetch<{ products: ProductDTO[] } | ProductDTO[]>("/api/buyer/wishlist")
      .then((data) => setProducts(Array.isArray(data) ? data : data.products))
      .catch(() => setProducts([]));
  }, []);
  if (!products) return <PageLoader label="Loading wishlist…" />;
  if (!products.length) {
    return <EmptyState title="Your wishlist is empty" message="Tap the heart on any product to save it here." action={<Link href="/explore" className="btn-primary mt-2">Explore Products</Link>} />;
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export function ProfileForm({ role }: { role: "buyer" | "seller" }) {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [image, setImage] = useState(user?.image || "");

  useEffect(() => setImage(user?.image || ""), [user]);

  if (!user) return <PageLoader label="Loading profile…" />;

  async function onPhoto(file: File | null) {
    if (!file) return;
    setUploading(true);
    try {
      setImage(await uploadImageFile(file));
      toast.success("Profile photo uploaded. Save to apply it.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Photo upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") || "").trim(),
      image: image.trim() || null,
      phone: String(form.get("phone") || "").trim() || null,
      bio: String(form.get("bio") || "").trim() || null,
      ...(role === "seller"
        ? { storeName: String(form.get("storeName") || "").trim() || null, storeBio: String(form.get("storeBio") || "").trim() || null }
        : {}),
    };
    if (payload.name.length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }
    setBusy(true);
    try {
      if (!DEMO_MODE) {
        await apiFetch(`/api/${role}/profile`, { method: "PATCH", body: JSON.stringify(payload) });
        await refreshUser();
      }
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Profile could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card max-w-2xl space-y-4 p-6 sm:p-8">
      <div className="flex items-center gap-4">
        <Avatar name={user.name} image={image || user.image} size="h-16 w-16" />
        <div>
          <p className="font-extrabold text-slate-900">{user.name}</p>
          <p className="text-sm text-slate-500">{user.email}</p>
          <span className="mt-1 inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold capitalize text-indigo-800">{user.role}</span>
          <span className="ml-2 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">{user.isBlocked ? "Blocked" : "Active"}</span>
        </div>
      </div>
      <Field label="Name">
        <input name="name" defaultValue={user.name} className="input" required />
      </Field>
      <Field label="Email" hint="Email, role and account status cannot be changed here.">
        <input value={user.email} className="input bg-slate-50" disabled />
      </Field>
      <Field label="Profile Photo URL">
        <span className="flex gap-2">
          <input value={image} onChange={(e) => setImage(e.target.value)} className="input" placeholder="https://example.com/photo.jpg" />
          <label className="btn-ghost shrink-0 cursor-pointer px-3">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            <span className="sr-only">Upload profile photo</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => void onPhoto(e.target.files?.[0] || null)} />
          </label>
        </span>
      </Field>
      <Field label="Phone">
        <input name="phone" className="input" placeholder="+880…" />
      </Field>
      <Field label="Bio">
        <textarea name="bio" className="input min-h-24" placeholder="A short bio about you" />
      </Field>
      {role === "seller" ? (
        <>
          <Field label="Store Name">
            <input name="storeName" defaultValue={user.storeName || ""} className="input" />
          </Field>
          <Field label="Store Description">
            <textarea name="storeBio" defaultValue={user.storeBio || ""} className="input min-h-24" />
          </Field>
          <p className="text-sm text-slate-600">
            Public store: <Link href={`/creators/${user.id}`} className="font-bold text-indigo-700 hover:underline">View your creator page</Link>
            {user.isVerifiedSeller ? " · Verified seller" : ""}
          </p>
        </>
      ) : null}
      <button type="submit" disabled={busy} className="btn-primary py-3">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className="hidden" />} Save Profile
      </button>
    </form>
  );
}
