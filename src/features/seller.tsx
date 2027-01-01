"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { apiFetch, DEMO_MODE, formatCurrency, formatDate, uploadImageFile } from "@/lib/api";
import { demoCategories, demoProducts, demoReviews } from "@/lib/demo";
import { demoOverviewSeller } from "@/lib/demo-dashboard";
import type { CategoryDTO, PaginatedResponse, ProductDTO, ReviewDTO } from "@/lib/types";
import { useToast } from "@/contexts/toast";
import { ConfirmDialog, EmptyState, Field, PageLoader, PaginationBar, SafeImage, Stars, StatCard, StatusLabel } from "@/components/ui";

interface SellerOverviewData {
  stats: {
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
    rejectedProducts: number;
    totalSales: number;
    grossRevenue: number;
    platformCommission: number;
    estimatedEarnings: number;
    averageRating: number;
  };
  monthlyChart: { month: string; sales: number; gross: number; earnings: number }[];
  bestSellingProducts: ProductDTO[];
}

export function SellerOverviewPage() {
  const [data, setData] = useState<SellerOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (DEMO_MODE) {
      setData(demoOverviewSeller);
      return;
    }
    apiFetch<SellerOverviewData>("/api/seller/overview").then(setData).catch((err) => setError(err instanceof Error ? err.message : "Overview could not be loaded."));
  }, []);
  if (error) return <EmptyState title="Overview could not be loaded" message={error} />;
  if (!data) return <PageLoader label="Loading Seller Studio…" />;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total products" value={data.stats.totalProducts} hint={`${data.stats.approvedProducts} approved · ${data.stats.pendingProducts} pending · ${data.stats.rejectedProducts} rejected`} />
        <StatCard label="Total sales" value={data.stats.totalSales} />
        <StatCard label="Estimated earnings (90%)" value={formatCurrency(data.stats.estimatedEarnings)} hint={`Gross ${formatCurrency(data.stats.grossRevenue)} · Commission ${formatCurrency(data.stats.platformCommission)}`} />
        <StatCard label="Average rating" value={data.stats.averageRating.toFixed(1)} />
      </div>
      <section className="card p-6">
        <h2 className="text-lg font-extrabold text-slate-900">Monthly sales &amp; earnings</h2>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.monthlyChart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="earnings" name="Earnings ($)" stroke="#4f46e5" fill="#c7d2fe" />
              <Area type="monotone" dataKey="sales" name="Sales" stroke="#f59e0b" fill="#fde68a" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="card p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-slate-900">Best-selling products</h2>
          <Link href="/dashboard/seller/products/add" className="btn-primary"><Plus className="h-4 w-4" /> Add Product</Link>
        </div>
        {data.bestSellingProducts.length ? (
          <ul className="mt-4 divide-y divide-slate-100">
            {data.bestSellingProducts.map((product) => (
              <li key={product.id} className="flex items-center gap-3 py-3 text-sm">
                <SafeImage src={product.thumbnailUrl} alt={product.title} className="h-12 w-16 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-900">{product.title}</p>
                  <p className="text-xs text-slate-500">{product.totalSales} sales · {product.averageRating.toFixed(1)} rating</p>
                </div>
                <span className="font-bold">{formatCurrency(product.effectivePrice)}</span>
                <StatusLabel status={product.status} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-slate-600">No sales yet. Add a product to get started.</p>
        )}
      </section>
    </div>
  );
}

export function SellerAddProductPage() {
  const toast = useToast();
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryDTO[]>(DEMO_MODE ? demoCategories : []);
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [previewImages, setPreviewImages] = useState("");
  const [digitalFile, setDigitalFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (DEMO_MODE) return;
    apiFetch<CategoryDTO[]>("/api/public/categories").then(setCategories).catch(() => setCategories([]));
  }, []);

  async function onThumbnail(file: File | null) {
    if (!file) return;
    setUploading(true);
    try {
      setThumbnailUrl(await uploadImageFile(file));
      toast.success("Thumbnail uploaded.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Thumbnail upload failed. Paste an image URL instead.");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const regularPrice = Number(form.get("regularPrice"));
    const discountRaw = String(form.get("discountPrice") || "").trim();
    const discountPrice = discountRaw ? Number(discountRaw) : null;
    const payload = {
      title: String(form.get("title") || "").trim(),
      categorySlug: String(form.get("categorySlug") || ""),
      shortDescription: String(form.get("shortDescription") || "").trim(),
      fullDescription: String(form.get("fullDescription") || "").trim(),
      thumbnailUrl: thumbnailUrl.trim(),
      previewImages: previewImages.split("\n").map((s) => s.trim()).filter(Boolean),
      regularPrice,
      discountPrice,
      tags: String(form.get("tags") || "").split(",").map((s) => s.trim()).filter(Boolean),
      fileType: String(form.get("fileType") || "").trim(),
      fileSize: String(form.get("fileSize") || "").trim(),
    };
    const problems: string[] = [];
    if (payload.title.length < 3) problems.push("Product name must be at least 3 characters.");
    if (!payload.categorySlug) problems.push("Choose a category.");
    if (payload.shortDescription.length < 10) problems.push("Short description must be at least 10 characters.");
    if (payload.fullDescription.length < 30) problems.push("Full description must be at least 30 characters.");
    if (!/^https?:\/\//.test(payload.thumbnailUrl) && !payload.thumbnailUrl.startsWith("/")) problems.push("Thumbnail image URL is required.");
    if (!payload.previewImages.length) problems.push("Add at least one preview image URL.");
    if (!(regularPrice > 0)) problems.push("Regular price must be greater than 0.");
    if (discountPrice !== null && !(discountPrice > 0 && discountPrice < regularPrice)) problems.push("Discount price must be lower than the regular price.");
    if (!payload.tags.length) problems.push("Add at least one tag.");
    if (!payload.fileType) problems.push("File type is required.");
    if (!payload.fileSize) problems.push("File size is required.");
    if (!digitalFile) problems.push("Digital product file is required and is stored privately.");
    if (digitalFile && digitalFile.size > 200 * 1024 * 1024) problems.push("Digital product file must be 200 MB or smaller.");
    if (problems.length) {
      setError(problems.join(" "));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (DEMO_MODE) throw new Error("Product submission is disabled in demo preview mode.");
      const body = new FormData();
      body.append("data", JSON.stringify(payload));
      if (digitalFile) body.append("digitalFile", digitalFile);
      await apiFetch("/api/seller/products", { method: "POST", body });
      toast.success("Product submitted for admin approval. Status: Pending.");
      router.push("/dashboard/seller/products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Product could not be submitted.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card max-w-3xl space-y-4 p-6 sm:p-8">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900">Add a digital product</h2>
        <p className="mt-1 text-sm text-slate-600">New products start as <strong>Pending</strong> and go public only after admin approval. The product file is stored privately.</p>
      </div>
      <Field label="Product Name">
        <input name="title" className="input" required placeholder="e.g. SaaS Dashboard UI Kit" />
      </Field>
      <Field label="Category">
        <select name="categorySlug" className="input" required defaultValue="">
          <option value="" disabled>Choose a category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </Field>
      <Field label="Short Description">
        <textarea name="shortDescription" className="input min-h-20" required placeholder="One or two sentences buyers see on cards." />
      </Field>
      <Field label="Full Description">
        <textarea name="fullDescription" className="input min-h-36" required placeholder="What is included, licence, compatibility, support…" />
      </Field>
      <Field label="Thumbnail Image">
        <span className="flex gap-2">
          <input value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} className="input" placeholder="https://example.com/thumbnail.jpg" />
          <label className="btn-ghost shrink-0 cursor-pointer px-3">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            <span className="sr-only">Upload thumbnail</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => void onThumbnail(e.target.files?.[0] || null)} />
          </label>
        </span>
      </Field>
      {thumbnailUrl ? <SafeImage src={thumbnailUrl} alt="Thumbnail preview" className="aspect-[4/3] w-full max-w-sm rounded-2xl object-cover" /> : null}
      <Field label="Preview Images" hint="One image URL per line.">
        <textarea value={previewImages} onChange={(e) => setPreviewImages(e.target.value)} className="input min-h-24" placeholder={"https://example.com/preview-1.jpg\nhttps://example.com/preview-2.jpg"} />
      </Field>
      <Field label="Digital Product File" hint="Stored privately. Buyers download it only after verified payment. Max 200 MB.">
        <input type="file" className="input" onChange={(e) => setDigitalFile(e.target.files?.[0] || null)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Regular Price (USD)">
          <input name="regularPrice" type="number" min="1" step="0.01" className="input" required placeholder="79" />
        </Field>
        <Field label="Discount Price (optional)">
          <input name="discountPrice" type="number" min="1" step="0.01" className="input" placeholder="59" />
        </Field>
        <Field label="File Type">
          <input name="fileType" className="input" required placeholder="ZIP, Figma, PNG, PDF…" />
        </Field>
        <Field label="File Size">
          <input name="fileSize" className="input" required placeholder="48 MB" />
        </Field>
      </div>
      <Field label="Tags" hint="Comma separated.">
        <input name="tags" className="input" required placeholder="ui kit, dashboard, figma" />
      </Field>
      {error ? <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">{error}</p> : null}
      <button type="submit" disabled={busy} className="btn-primary w-full py-3">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Submit for Approval
      </button>
    </form>
  );
}

export function SellerProductsPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedResponse<ProductDTO> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductDTO | null>(null);
  const [editTarget, setEditTarget] = useState<ProductDTO | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const load = useCallback(() => {
    if (DEMO_MODE) {
      setData({ items: demoProducts, totalCount: demoProducts.length, currentPage: 1, totalPages: 1, pageSize: 10 });
      return;
    }
    apiFetch<PaginatedResponse<ProductDTO>>(`/api/seller/products?page=${page}&pageSize=10`)
      .then(setData)
      .catch(() => setData({ items: [], totalCount: 0, currentPage: page, totalPages: 1, pageSize: 10 }));
  }, [page]);
  useEffect(load, [load]);

  async function onDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      if (!DEMO_MODE) await apiFetch(`/api/seller/products/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Product deleted/archived.");
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Product could not be deleted.");
    } finally {
      setBusy(false);
    }
  }

  async function onEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editTarget) return;
    const form = new FormData(event.currentTarget);
    const payload = {
      title: String(form.get("title") || "").trim(),
      shortDescription: String(form.get("shortDescription") || "").trim(),
      regularPrice: Number(form.get("regularPrice")),
      discountPrice: String(form.get("discountPrice") || "").trim() ? Number(form.get("discountPrice")) : null,
    };
    setBusy(true);
    try {
      if (!DEMO_MODE) await apiFetch(`/api/seller/products/${editTarget.id}`, { method: "PATCH", body: JSON.stringify(payload) });
      toast.success("Product updated. Important changes return it to Pending for re-approval.");
      setEditTarget(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Product could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  if (!data) return <PageLoader label="Loading your products…" />;
  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Link href="/dashboard/seller/products/add" className="btn-primary"><Plus className="h-4 w-4" /> Add Product</Link>
      </div>
      {data.items.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Product</th><th>Category</th><th>Price</th><th>Sales</th><th>Rating</th><th>Status</th><th>Created</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {data.items.map((product) => (
                <tr key={product.id}>
                  <td>
                    <span className="flex items-center gap-3">
                      <SafeImage src={product.thumbnailUrl} alt={product.title} className="h-11 w-16 rounded-lg object-cover" />
                      <span>
                        <span className="block font-bold text-slate-900">{product.title}</span>
                        {product.status === "rejected" && product.rejectionReason ? (
                          <span className="block max-w-xs text-xs text-red-600">Rejected: {product.rejectionReason}</span>
                        ) : null}
                      </span>
                    </span>
                  </td>
                  <td>{product.categoryName}</td>
                  <td className="font-semibold">{formatCurrency(product.effectivePrice)}</td>
                  <td>{product.totalSales}</td>
                  <td>{product.averageRating.toFixed(1)}</td>
                  <td><StatusLabel status={product.status} /></td>
                  <td>{formatDate(product.createdAt)}</td>
                  <td>
                    <div className="flex gap-2">
                      <Link href={`/products/${product.slug}`} className="btn-ghost px-3 py-1.5">View</Link>
                      <button type="button" onClick={() => setEditTarget(product)} className="btn-ghost px-3 py-1.5"><Pencil className="h-3.5 w-3.5" /> Update</button>
                      <button type="button" onClick={() => setDeleteTarget(product)} className="btn-ghost px-3 py-1.5 text-red-600"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No products yet" message="Add your first digital product for admin approval." action={<Link href="/dashboard/seller/products/add" className="btn-primary mt-2">Add Product</Link>} />
      )}
      <PaginationBar page={page} totalPages={data.totalPages} totalCount={data.totalCount} onPage={setPage} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this product?"
        message={`“${deleteTarget?.title}” will be deleted or archived and removed from public sale.`}
        confirmLabel="Delete Product"
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void onDelete()}
      />
      {editTarget ? (
        <form onSubmit={onEdit} className="card mt-6 max-w-2xl space-y-4 p-6">
          <h2 className="font-extrabold text-slate-900">Update “{editTarget.title}”</h2>
          <Field label="Product Name"><input name="title" defaultValue={editTarget.title} className="input" required /></Field>
          <Field label="Short Description"><textarea name="shortDescription" defaultValue={editTarget.shortDescription} className="input min-h-20" required /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Regular Price"><input name="regularPrice" type="number" min="1" step="0.01" defaultValue={editTarget.regularPrice} className="input" required /></Field>
            <Field label="Discount Price"><input name="discountPrice" type="number" min="1" step="0.01" defaultValue={editTarget.discountPrice || ""} className="input" /></Field>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="btn-primary">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save Update</button>
            <button type="button" onClick={() => setEditTarget(null)} className="btn-ghost">Cancel</button>
          </div>
        </form>
      ) : null}
    </div>
  );
}

interface SellerSaleRow {
  orderId: string;
  orderNumber: string;
  productId: string;
  productTitle: string;
  purchaseDate: string;
  quantity: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
}

export function SellerSalesPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedResponse<SellerSaleRow> | null>(null);
  useEffect(() => {
    if (DEMO_MODE) {
      setData({
        items: demoProducts.slice(0, 3).map((p, i) => ({
          orderId: `demo-${i}`,
          orderNumber: `PM-DEMO-${1001 + i}`,
          productId: p.id,
          productTitle: p.title,
          purchaseDate: "2026-12-20T00:00:00.000Z",
          quantity: 1,
          grossSale: p.effectivePrice,
          commission: Math.round(p.effectivePrice * 10) / 100,
          netEarnings: Math.round(p.effectivePrice * 90) / 100,
        })),
        totalCount: 3,
        currentPage: 1,
        totalPages: 1,
        pageSize: 10,
      });
      return;
    }
    apiFetch<PaginatedResponse<SellerSaleRow>>(`/api/seller/sales?page=${page}&pageSize=10`)
      .then(setData)
      .catch(() => setData({ items: [], totalCount: 0, currentPage: page, totalPages: 1, pageSize: 10 }));
  }, [page]);
  if (!data) return <PageLoader label="Loading sales…" />;
  return (
    <div>
      {data.items.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Order ID</th><th>Product</th><th>Purchase Date</th><th>Quantity</th><th>Gross Sale</th><th>Commission (10%)</th><th>Net Earnings (90%)</th></tr>
            </thead>
            <tbody>
              {data.items.map((row) => (
                <tr key={`${row.orderId}-${row.productId}`}>
                  <td className="font-bold text-slate-900">{row.orderNumber}</td>
                  <td>{row.productTitle}</td>
                  <td>{formatDate(row.purchaseDate)}</td>
                  <td>{row.quantity}</td>
                  <td>{formatCurrency(row.grossSale)}</td>
                  <td>{formatCurrency(row.commission)}</td>
                  <td className="font-bold text-emerald-700">{formatCurrency(row.netEarnings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No sales yet" message="Verified paid orders for your products will appear here." />
      )}
      <PaginationBar page={page} totalPages={data.totalPages} totalCount={data.totalCount} onPage={setPage} />
    </div>
  );
}

interface EarningsPayload {
  totalGrossSales: number;
  platformCommission: number;
  estimatedNetEarnings: number;
  history: { month: string; gross: number; commission: number; net: number }[];
}

export function SellerEarningsPage() {
  const [data, setData] = useState<EarningsPayload | null>(null);
  useEffect(() => {
    if (DEMO_MODE) {
      setData({
        totalGrossSales: 8420,
        platformCommission: 842,
        estimatedNetEarnings: 7578,
        history: demoOverviewSeller.monthlyChart.map((m) => ({ month: m.month, gross: m.gross, commission: Math.round(m.gross * 10) / 100, net: m.earnings })),
      });
      return;
    }
    apiFetch<EarningsPayload>("/api/seller/earnings").then(setData).catch(() => setData({ totalGrossSales: 0, platformCommission: 0, estimatedNetEarnings: 0, history: [] }));
  }, []);
  if (!data) return <PageLoader label="Loading earnings…" />;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total gross sales" value={formatCurrency(data.totalGrossSales)} />
        <StatCard label="Platform commission (10%)" value={formatCurrency(data.platformCommission)} />
        <StatCard label="Estimated net earnings (90%)" value={formatCurrency(data.estimatedNetEarnings)} />
      </div>
      <section className="card p-6">
        <h2 className="text-lg font-extrabold text-slate-900">Earnings history</h2>
        <p className="mt-1 text-sm text-slate-600">Calculated from verified paid orders. Automated bank payouts are not part of this assignment.</p>
        {data.history.length ? (
          <div className="table-wrap mt-4 shadow-none">
            <table>
              <thead><tr><th>Month</th><th>Gross</th><th>Commission</th><th>Net</th></tr></thead>
              <tbody>
                {data.history.map((row) => (
                  <tr key={row.month}>
                    <td className="font-bold text-slate-900">{row.month}</td>
                    <td>{formatCurrency(row.gross)}</td>
                    <td>{formatCurrency(row.commission)}</td>
                    <td className="font-bold text-emerald-700">{formatCurrency(row.net)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-600">No earnings history yet.</p>
        )}
      </section>
    </div>
  );
}

export function SellerReviewsPage() {
  const [reviews, setReviews] = useState<ReviewDTO[] | null>(null);
  const [productFilter, setProductFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  useEffect(() => {
    if (DEMO_MODE) {
      setReviews(demoReviews);
      return;
    }
    apiFetch<ReviewDTO[]>("/api/seller/reviews").then(setReviews).catch(() => setReviews([]));
  }, []);
  if (!reviews) return <PageLoader label="Loading reviews…" />;
  const products = [...new Map(reviews.map((r) => [r.productId, r.productTitle || r.productId])).entries()];
  const filtered = reviews.filter(
    (r) => (!productFilter || r.productId === productFilter) && (!ratingFilter || r.rating === Number(ratingFilter)),
  );
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <select className="input w-auto" value={productFilter} onChange={(e) => setProductFilter(e.target.value)} aria-label="Filter by product">
          <option value="">All products</option>
          {products.map(([id, title]) => (
            <option key={id} value={id}>{title}</option>
          ))}
        </select>
        <select className="input w-auto" value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)} aria-label="Filter by rating">
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{n} stars</option>
          ))}
        </select>
      </div>
      {filtered.length ? (
        <div className="space-y-4">
          {filtered.map((review) => (
            <article key={review.id} className="card p-5">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-bold text-slate-900">{review.buyerName}</p>
                <span className="text-sm text-slate-500">on {review.productTitle}</span>
                <span className="ml-auto"><Stars rating={review.rating} /></span>
              </div>
              <p className="mt-2 text-slate-700">{review.comment}</p>
              <p className="mt-2 text-xs text-slate-500">{formatDate(review.createdAt)} · Sellers cannot edit or delete customer reviews.</p>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="No reviews match" message="Reviews for your products will appear here." />
      )}
    </div>
  );
}
