"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Loader2, Plus, Search, Trash2 } from "lucide-react";
import { apiFetch, DEMO_MODE, formatCurrency, formatDate } from "@/lib/api";
import { demoProducts, demoReviews } from "@/lib/demo";
import { demoOrders, demoOverviewAdmin } from "@/lib/demo-dashboard";
import type { CouponDTO, OrderDTO, PaginatedResponse, PaymentDTO, ProductDTO, ReviewDTO, SellerApplicationDTO, UserProfile, UserRole } from "@/lib/types";
import { useToast } from "@/contexts/toast";
import { Avatar, ConfirmDialog, EmptyState, Field, PageLoader, PaginationBar, SafeImage, Stars, StatCard, StatusLabel } from "@/components/ui";

interface AdminOverviewData {
  stats: {
    totalUsers: number;
    totalSellers: number;
    totalBuyers: number;
    totalAdmins: number;
    totalProducts: number;
    pendingProductApprovals: number;
    pendingSellerApplications: number;
    pendingApprovals: number;
    totalOrders: number;
    paidOrders: number;
    verifiedGrossRevenue: number;
  };
  monthlyRevenueChart: { month: string; orders: number; revenue: number }[];
  userRegistrationsChart: { month: string; registrations: number }[];
  categoryDistribution: { name: string; count: number; sales: number }[];
}

export function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (DEMO_MODE) {
      setData(demoOverviewAdmin);
      return;
    }
    apiFetch<AdminOverviewData>("/api/admin/overview").then(setData).catch((err) => setError(err instanceof Error ? err.message : "Overview could not be loaded."));
  }, []);
  if (error) return <EmptyState title="Overview could not be loaded" message={error} />;
  if (!data) return <PageLoader label="Loading Admin Console…" />;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={data.stats.totalUsers} hint={`${data.stats.totalSellers} sellers · ${data.stats.totalBuyers} buyers · ${data.stats.totalAdmins} admins`} />
        <StatCard label="Total products" value={data.stats.totalProducts} hint={`${data.stats.pendingProductApprovals} pending product approvals`} />
        <StatCard label="Pending approvals" value={data.stats.pendingApprovals} hint={`${data.stats.pendingSellerApplications} seller applications`} />
        <StatCard label="Verified gross revenue" value={formatCurrency(data.stats.verifiedGrossRevenue)} hint={`${data.stats.paidOrders} paid of ${data.stats.totalOrders} orders`} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-lg font-extrabold text-slate-900">Monthly sales &amp; revenue</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlyRevenueChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" name="Revenue ($)" stroke="#4f46e5" fill="#c7d2fe" />
                <Area type="monotone" dataKey="orders" name="Orders" stroke="#f59e0b" fill="#fde68a" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="card p-6">
          <h2 className="text-lg font-extrabold text-slate-900">User registrations</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.userRegistrationsChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="registrations" name="Registrations" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
      <section className="card p-6">
        <h2 className="text-lg font-extrabold text-slate-900">Product category distribution</h2>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.categoryDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" name="Products" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              <Bar dataKey="sales" name="Sales" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

export function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [data, setData] = useState<PaginatedResponse<UserProfile> | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const toast = useToast();

  const load = useCallback(() => {
    if (DEMO_MODE) {
      const users: UserProfile[] = [
        { id: "u1", name: "Demo Admin", email: "admin@demo.pixelmart.local", role: "admin", isBlocked: false, isVerifiedSeller: false, createdAt: "2026-11-01T00:00:00.000Z" },
        { id: "u2", name: "Demo Seller", email: "seller@demo.pixelmart.local", role: "seller", isBlocked: false, isVerifiedSeller: true, storeName: "Pixel Studio", createdAt: "2026-11-05T00:00:00.000Z" },
        { id: "u3", name: "Demo Buyer", email: "buyer@demo.pixelmart.local", role: "buyer", isBlocked: false, isVerifiedSeller: false, createdAt: "2026-11-10T00:00:00.000Z" },
      ];
      setData({ items: users, totalCount: users.length, currentPage: 1, totalPages: 1, pageSize: 10 });
      return;
    }
    const qs = new URLSearchParams({ page: String(page), pageSize: "10" });
    if (search.trim()) qs.set("search", search.trim());
    apiFetch<PaginatedResponse<UserProfile>>(`/api/admin/users?${qs.toString()}`)
      .then(setData)
      .catch(() => setData({ items: [], totalCount: 0, currentPage: page, totalPages: 1, pageSize: 10 }));
  }, [page, search]);
  useEffect(load, [load]);

  async function updateUser(user: UserProfile, patch: { role?: UserRole; isBlocked?: boolean }) {
    setBusyId(user.id);
    try {
      if (!DEMO_MODE) await apiFetch(`/api/admin/users/${user.id}`, { method: "PATCH", body: JSON.stringify(patch) });
      toast.success("User updated.");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "User could not be updated. The only active Admin cannot be demoted or blocked.");
    } finally {
      setBusyId(null);
    }
  }

  if (!data) return <PageLoader label="Loading users…" />;
  return (
    <div>
      <form
        className="card mb-4 flex items-center gap-2 p-2"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          load();
        }}
        role="search"
      >
        <Search className="ml-2 h-5 w-5 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email…" aria-label="Search users" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        <button type="submit" className="btn-primary">Search</button>
      </form>
      {data.items.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Account Status</th><th>Registered</th><th>Actions</th></tr></thead>
            <tbody>
              {data.items.map((user) => (
                <tr key={user.id}>
                  <td>
                    <span className="flex items-center gap-3">
                      <Avatar name={user.name} image={user.image} size="h-9 w-9" />
                      <span className="font-bold text-slate-900">{user.name}</span>
                    </span>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <select
                      className="input w-auto py-1.5 capitalize"
                      value={user.role}
                      disabled={busyId === user.id}
                      aria-label={`Change role for ${user.name}`}
                      onChange={(e) => void updateUser(user, { role: e.target.value as UserRole })}
                    >
                      <option value="buyer">Buyer</option>
                      <option value="seller">Seller</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td><StatusLabel status={user.isBlocked ? "blocked" : "active"} /></td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>
                    {user.isBlocked ? (
                      <button type="button" disabled={busyId === user.id} onClick={() => void updateUser(user, { isBlocked: false })} className="btn-ghost px-3 py-1.5">Unblock</button>
                    ) : (
                      <button type="button" disabled={busyId === user.id} onClick={() => void updateUser(user, { isBlocked: true })} className="btn-ghost px-3 py-1.5 text-red-600">Block</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No users found" message="Registered users will appear here." />
      )}
      <PaginationBar page={page} totalPages={data.totalPages} totalCount={data.totalCount} onPage={setPage} />
      <p className="text-xs text-slate-500">Blocked users lose access to purchasing, selling, uploads and dashboards. The only active Admin cannot be demoted or blocked — enforced by the server.</p>
    </div>
  );
}

export function AdminSellersPage() {
  const [applications, setApplications] = useState<SellerApplicationDTO[] | null>(null);
  const [rejectTarget, setRejectTarget] = useState<SellerApplicationDTO | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const load = useCallback(() => {
    if (DEMO_MODE) {
      setApplications([
        {
          id: "demo-app",
          userId: "u3",
          userName: "Demo Buyer",
          userEmail: "buyer@demo.pixelmart.local",
          storeName: "Sample Store",
          storeDescription: "Sample seller application shown in demo preview mode.",
          specialties: ["UI kits"],
          experienceYears: 2,
          status: "pending",
          createdAt: "2026-12-28T00:00:00.000Z",
          updatedAt: "2026-12-28T00:00:00.000Z",
        },
      ]);
      return;
    }
    apiFetch<SellerApplicationDTO[]>("/api/admin/seller-applications").then(setApplications).catch(() => setApplications([]));
  }, []);
  useEffect(load, [load]);

  async function decide(application: SellerApplicationDTO, status: "approved" | "rejected") {
    setBusy(true);
    try {
      if (!DEMO_MODE) {
        await apiFetch(`/api/admin/seller-applications/${application.id}`, {
          method: "PATCH",
          body: JSON.stringify({ status, adminNote: status === "rejected" ? reason.trim() : null }),
        });
      }
      toast.success(status === "approved" ? "Seller approved. Their role is now Seller." : "Seller application rejected.");
      setRejectTarget(null);
      setReason("");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Application could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  if (!applications) return <PageLoader label="Loading seller applications…" />;
  return (
    <div className="space-y-4">
      {applications.length ? (
        applications.map((application) => (
          <article key={application.id} className="card p-6">
            <div className="flex flex-wrap items-start gap-3">
              <Avatar name={application.userName || application.storeName} image={application.userImage} />
              <div className="min-w-0 flex-1">
                <h2 className="font-extrabold text-slate-900">{application.storeName}</h2>
                <p className="text-sm text-slate-500">{application.userName} · {application.userEmail} · {formatDate(application.createdAt)}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{application.storeDescription}</p>
                <p className="mt-2 text-xs text-slate-500">
                  {application.specialties?.join(", ")}
                  {application.experienceYears ? ` · ${application.experienceYears} years experience` : ""}
                  {application.portfolioUrl ? (
                    <>
                      {" · "}
                      <a href={application.portfolioUrl} target="_blank" rel="noreferrer" className="font-semibold text-indigo-700 hover:underline">Portfolio</a>
                    </>
                  ) : null}
                </p>
              </div>
              <StatusLabel status={application.status} />
            </div>
            {application.status === "pending" ? (
              <div className="mt-4 flex gap-2">
                <button type="button" disabled={busy} onClick={() => void decide(application, "approved")} className="btn-primary">Approve Seller</button>
                <button type="button" disabled={busy} onClick={() => setRejectTarget(application)} className="btn-ghost text-red-600">Reject</button>
              </div>
            ) : null}
          </article>
        ))
      ) : (
        <EmptyState title="No seller applications" message="Buyer applications to become sellers will appear here." />
      )}
      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title="Reject seller application?"
        message="Give a reason the applicant can act on."
        confirmLabel="Reject Application"
        busy={busy}
        onCancel={() => setRejectTarget(null)}
        onConfirm={() => rejectTarget && void decide(rejectTarget, "rejected")}
      >
        <textarea className="input mt-4 min-h-24" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Rejection reason" aria-label="Rejection reason" />
      </ConfirmDialog>
    </div>
  );
}

export function AdminProductsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [data, setData] = useState<PaginatedResponse<ProductDTO> | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ProductDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductDTO | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const load = useCallback(() => {
    if (DEMO_MODE) {
      const items = status ? demoProducts.filter((p) => p.status === status) : demoProducts;
      setData({ items, totalCount: items.length, currentPage: 1, totalPages: 1, pageSize: 10 });
      return;
    }
    const qs = new URLSearchParams({ page: String(page), pageSize: "10" });
    if (status) qs.set("status", status);
    apiFetch<PaginatedResponse<ProductDTO>>(`/api/admin/products?${qs.toString()}`)
      .then(setData)
      .catch(() => setData({ items: [], totalCount: 0, currentPage: page, totalPages: 1, pageSize: 10 }));
  }, [page, status]);
  useEffect(load, [load]);

  async function setProductStatus(product: ProductDTO, nextStatus: string) {
    if (nextStatus === "rejected" && reason.trim().length < 3) {
      toast.error("A rejection reason is required.");
      return;
    }
    setBusy(true);
    try {
      if (!DEMO_MODE) {
        await apiFetch(`/api/admin/products/${product.id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus, rejectionReason: nextStatus === "rejected" ? reason.trim() : null }),
        });
      }
      toast.success(`Product ${nextStatus}.`);
      setRejectTarget(null);
      setReason("");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Product status could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  async function onDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      if (!DEMO_MODE) await apiFetch(`/api/admin/products/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Product deleted.");
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Product could not be deleted.");
    } finally {
      setBusy(false);
    }
  }

  if (!data) return <PageLoader label="Loading products…" />;
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Product status filter">
        {["", "pending", "approved", "rejected", "archived"].map((value) => (
          <button
            key={value || "all"}
            type="button"
            role="tab"
            aria-selected={status === value}
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
            className={status === value ? "btn-primary capitalize" : "btn-ghost capitalize"}
          >
            {value || "All"}
          </button>
        ))}
      </div>
      {data.items.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Product</th><th>Seller</th><th>Category</th><th>Price</th><th>Status</th><th>Submitted</th><th>Actions</th></tr></thead>
            <tbody>
              {data.items.map((product) => (
                <tr key={product.id}>
                  <td>
                    <span className="flex items-center gap-3">
                      <SafeImage src={product.thumbnailUrl} alt={product.title} className="h-11 w-16 rounded-lg object-cover" />
                      <span className="font-bold text-slate-900">{product.title}</span>
                    </span>
                  </td>
                  <td>{product.seller?.storeName || product.seller?.name || "—"}</td>
                  <td>{product.categoryName}</td>
                  <td className="font-semibold">{formatCurrency(product.effectivePrice)}</td>
                  <td><StatusLabel status={product.status} /></td>
                  <td>{formatDate(product.createdAt)}</td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/products/${product.slug}`} className="btn-ghost px-3 py-1.5">View</Link>
                      {product.status !== "approved" ? (
                        <button type="button" disabled={busy} onClick={() => void setProductStatus(product, "approved")} className="btn-primary px-3 py-1.5">Approve</button>
                      ) : null}
                      {product.status !== "rejected" ? (
                        <button type="button" disabled={busy} onClick={() => setRejectTarget(product)} className="btn-ghost px-3 py-1.5 text-red-600">Reject</button>
                      ) : null}
                      {product.status !== "archived" ? (
                        <button type="button" disabled={busy} onClick={() => void setProductStatus(product, "archived")} className="btn-ghost px-3 py-1.5">Archive</button>
                      ) : null}
                      <button type="button" disabled={busy} onClick={() => setDeleteTarget(product)} className="btn-ghost px-3 py-1.5 text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No products in this status" message="Products submitted by sellers will appear here for moderation." />
      )}
      <PaginationBar page={page} totalPages={data.totalPages} totalCount={data.totalCount} onPage={setPage} />
      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title="Reject this product?"
        message="A rejection reason is required and will be shown to the seller."
        confirmLabel="Reject Product"
        busy={busy}
        onCancel={() => setRejectTarget(null)}
        onConfirm={() => rejectTarget && void setProductStatus(rejectTarget, "rejected")}
      >
        <textarea className="input mt-4 min-h-24" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Rejection reason" aria-label="Rejection reason" />
      </ConfirmDialog>
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this product?"
        message={`“${deleteTarget?.title}” will be permanently deleted.`}
        confirmLabel="Delete Product"
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void onDelete()}
      />
    </div>
  );
}

export function AdminOrdersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [data, setData] = useState<PaginatedResponse<OrderDTO> | null>(null);
  const [selected, setSelected] = useState<OrderDTO | null>(null);

  const load = useCallback(() => {
    if (DEMO_MODE) {
      setData({ items: demoOrders, totalCount: demoOrders.length, currentPage: 1, totalPages: 1, pageSize: 10 });
      return;
    }
    const qs = new URLSearchParams({ page: String(page), pageSize: "10" });
    if (search.trim()) qs.set("search", search.trim());
    if (status) qs.set("status", status);
    apiFetch<PaginatedResponse<OrderDTO>>(`/api/admin/orders?${qs.toString()}`)
      .then(setData)
      .catch(() => setData({ items: [], totalCount: 0, currentPage: page, totalPages: 1, pageSize: 10 }));
  }, [page, search, status]);
  useEffect(load, [load]);

  if (!data) return <PageLoader label="Loading orders…" />;
  return (
    <div>
      <form
        className="card mb-4 flex flex-wrap items-center gap-2 p-2"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          load();
        }}
      >
        <Search className="ml-2 h-5 w-5 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Order ID or buyer email…" aria-label="Search orders" className="min-w-48 flex-1 bg-transparent text-sm outline-none" />
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button type="submit" className="btn-primary">Search</button>
      </form>
      {data.items.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Order ID</th><th>Buyer</th><th>Products</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {data.items.map((order) => (
                <tr key={order.id}>
                  <td className="font-bold text-slate-900">{order.orderNumber}</td>
                  <td>{order.buyerName || order.buyerEmail}<span className="block text-xs text-slate-500">{order.buyerEmail}</span></td>
                  <td>{order.items.map((i) => i.title).join(", ")}</td>
                  <td className="font-semibold">{formatCurrency(order.totalAmount)}</td>
                  <td><StatusLabel status={order.paymentStatus} /></td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td><button type="button" onClick={() => setSelected(order)} className="btn-ghost px-3 py-1.5">Details</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No orders found" message="Orders will appear here after checkout." />
      )}
      <PaginationBar page={page} totalPages={data.totalPages} totalCount={data.totalCount} onPage={setPage} />
      <p className="text-xs text-slate-500">Admins cannot manually mark unverified orders as paid. Payment status changes only through server verification.</p>
      {selected ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-label="Order details">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-extrabold text-slate-900">Order {selected.orderNumber}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Buyer</dt><dd className="font-semibold">{selected.buyerEmail}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Transaction</dt><dd className="font-semibold">{selected.transactionId || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Coupon</dt><dd className="font-semibold">{selected.couponCode || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Total</dt><dd className="font-bold">{formatCurrency(selected.totalAmount)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Status</dt><dd><StatusLabel status={selected.paymentStatus} /></dd></div>
            </dl>
            <button type="button" onClick={() => setSelected(null)} className="btn-primary mt-6 w-full">Close</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AdminPaymentsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [data, setData] = useState<PaginatedResponse<PaymentDTO> | null>(null);

  const load = useCallback(() => {
    if (DEMO_MODE) {
      setData({
        items: [
          {
            id: "pay1",
            transactionId: "demo-transaction",
            orderId: demoOrders[0].id,
            orderNumber: demoOrders[0].orderNumber,
            buyerId: "demo-buyer",
            buyerName: "Demo Buyer",
            buyerEmail: "buyer@demo.pixelmart.local",
            gateway: "stripe",
            amount: 118,
            currency: "usd",
            status: "succeeded",
            validatedAt: "2026-12-20T00:00:00.000Z",
            createdAt: "2026-12-20T00:00:00.000Z",
          },
        ],
        totalCount: 1,
        currentPage: 1,
        totalPages: 1,
        pageSize: 10,
      });
      return;
    }
    const qs = new URLSearchParams({ page: String(page), pageSize: "10" });
    if (search.trim()) qs.set("search", search.trim());
    if (status) qs.set("status", status);
    apiFetch<PaginatedResponse<PaymentDTO>>(`/api/admin/payments?${qs.toString()}`)
      .then(setData)
      .catch(() => setData({ items: [], totalCount: 0, currentPage: page, totalPages: 1, pageSize: 10 }));
  }, [page, search, status]);
  useEffect(load, [load]);

  if (!data) return <PageLoader label="Loading payments…" />;
  return (
    <div>
      <form
        className="card mb-4 flex flex-wrap items-center gap-2 p-2"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          load();
        }}
      >
        <Search className="ml-2 h-5 w-5 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Transaction ID…" aria-label="Search payments" className="min-w-48 flex-1 bg-transparent text-sm outline-none" />
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="succeeded">Succeeded</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button type="submit" className="btn-primary">Search</button>
      </form>
      {data.items.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Transaction ID</th><th>Order ID</th><th>Buyer</th><th>Gateway</th><th>Amount</th><th>Status</th><th>Validated</th></tr></thead>
            <tbody>
              {data.items.map((payment) => (
                <tr key={payment.id}>
                  <td className="font-mono text-xs font-semibold text-slate-900">{payment.transactionId}</td>
                  <td>{payment.orderNumber || payment.orderId}</td>
                  <td>{payment.buyerName || payment.buyerEmail}</td>
                  <td className="capitalize">{payment.gateway}</td>
                  <td className="font-semibold">{formatCurrency(payment.amount)} {payment.currency.toUpperCase()}</td>
                  <td><StatusLabel status={payment.status} /></td>
                  <td>{formatDate(payment.validatedAt || payment.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No payments found" message="Gateway-validated payments will appear here. Sensitive card data is never shown." />
      )}
      <PaginationBar page={page} totalPages={data.totalPages} totalCount={data.totalCount} onPage={setPage} />
    </div>
  );
}

export function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewDTO[] | null>(null);
  const [target, setTarget] = useState<ReviewDTO | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const load = useCallback(() => {
    if (DEMO_MODE) {
      setReviews(demoReviews);
      return;
    }
    apiFetch<ReviewDTO[]>("/api/admin/reviews").then(setReviews).catch(() => setReviews([]));
  }, []);
  useEffect(load, [load]);

  async function onRemove() {
    if (!target) return;
    if (reason.trim().length < 3) {
      toast.error("A moderation reason is required.");
      return;
    }
    setBusy(true);
    try {
      if (!DEMO_MODE) {
        await apiFetch(`/api/admin/reviews/${target.id}/moderate`, {
          method: "PATCH",
          body: JSON.stringify({ isRemoved: true, moderationReason: reason.trim() }),
        });
      }
      toast.success("Review removed.");
      setTarget(null);
      setReason("");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Review could not be moderated.");
    } finally {
      setBusy(false);
    }
  }

  if (!reviews) return <PageLoader label="Loading reviews…" />;
  return (
    <div>
      {reviews.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Reviewer</th><th>Product</th><th>Rating</th><th>Comment</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {reviews.map((review) => (
                <tr key={review.id}>
                  <td className="font-semibold text-slate-900">{review.buyerName}</td>
                  <td>{review.productTitle}</td>
                  <td><Stars rating={review.rating} /></td>
                  <td className="max-w-xs"><span className="line-clamp-2">{review.comment}</span>{review.isRemoved ? <span className="text-xs text-red-600">Removed: {review.moderationReason}</span> : null}</td>
                  <td>{formatDate(review.createdAt)}</td>
                  <td>
                    {!review.isRemoved ? (
                      <button type="button" onClick={() => setTarget(review)} className="btn-ghost px-3 py-1.5 text-red-600">Remove</button>
                    ) : (
                      <StatusLabel status="archived" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No reviews yet" message="Customer reviews will appear here for moderation." />
      )}
      <ConfirmDialog
        open={Boolean(target)}
        title="Remove this review?"
        message="A moderation reason is required."
        confirmLabel="Remove Review"
        busy={busy}
        onCancel={() => setTarget(null)}
        onConfirm={() => void onRemove()}
      >
        <textarea className="input mt-4 min-h-24" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Moderation reason" aria-label="Moderation reason" />
      </ConfirmDialog>
    </div>
  );
}

export function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponDTO[] | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const load = useCallback(() => {
    if (DEMO_MODE) {
      setCoupons([
        { id: "cp1", code: "PIXEL20", discountType: "percent", discountValue: 20, minOrderAmount: 50, maxUses: 100, usedCount: 12, expiresAt: "2027-12-31T00:00:00.000Z", isActive: true, createdAt: "2026-12-01T00:00:00.000Z" },
      ]);
      return;
    }
    apiFetch<CouponDTO[]>("/api/admin/coupons").then(setCoupons).catch(() => setCoupons([]));
  }, []);
  useEffect(load, [load]);

  async function onCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      code: String(form.get("code") || "").trim().toUpperCase(),
      discountType: String(form.get("discountType") || "percent"),
      discountValue: Number(form.get("discountValue")),
      minOrderAmount: Number(form.get("minOrderAmount") || 0),
      maxUses: String(form.get("maxUses") || "").trim() ? Number(form.get("maxUses")) : null,
      expiresAt: String(form.get("expiresAt") || "").trim() || null,
      isActive: true,
    };
    if (payload.code.length < 3 || !(payload.discountValue > 0)) {
      toast.error("Coupon code (3+ characters) and a positive discount value are required.");
      return;
    }
    setBusy(true);
    try {
      if (!DEMO_MODE) await apiFetch("/api/admin/coupons", { method: "POST", body: JSON.stringify(payload) });
      toast.success(`Coupon ${payload.code} created.`);
      event.currentTarget.reset();
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Coupon could not be created.");
    } finally {
      setBusy(false);
    }
  }

  async function onToggle(coupon: CouponDTO) {
    try {
      if (!DEMO_MODE) await apiFetch(`/api/admin/coupons/${coupon.id}`, { method: "PATCH", body: JSON.stringify({ isActive: !coupon.isActive }) });
      toast.success(coupon.isActive ? "Coupon deactivated." : "Coupon activated.");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Coupon could not be updated.");
    }
  }

  async function onDelete(coupon: CouponDTO) {
    try {
      if (!DEMO_MODE) await apiFetch(`/api/admin/coupons/${coupon.id}`, { method: "DELETE" });
      toast.success("Coupon deleted.");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Coupon could not be deleted.");
    }
  }

  if (!coupons) return <PageLoader label="Loading coupons…" />;
  return (
    <div className="space-y-6">
      <form onSubmit={onCreate} className="card grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
        <h2 className="text-lg font-extrabold text-slate-900 sm:col-span-2 lg:col-span-3">Create coupon</h2>
        <Field label="Code"><input name="code" className="input uppercase" required placeholder="PIXEL20" /></Field>
        <Field label="Discount type">
          <select name="discountType" className="input">
            <option value="percent">Percent (%)</option>
            <option value="fixed">Fixed amount ($)</option>
          </select>
        </Field>
        <Field label="Discount value"><input name="discountValue" type="number" min="1" step="0.01" className="input" required placeholder="20" /></Field>
        <Field label="Minimum order"><input name="minOrderAmount" type="number" min="0" step="0.01" className="input" placeholder="50" /></Field>
        <Field label="Max uses"><input name="maxUses" type="number" min="1" className="input" placeholder="100" /></Field>
        <Field label="Expiry date"><input name="expiresAt" type="date" className="input" /></Field>
        <div className="sm:col-span-2 lg:col-span-3">
          <button type="submit" disabled={busy} className="btn-primary">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Create Coupon</button>
        </div>
      </form>
      {coupons.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Code</th><th>Discount</th><th>Min Order</th><th>Usage</th><th>Expires</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id}>
                  <td className="font-mono font-bold text-slate-900">{coupon.code}</td>
                  <td>{coupon.discountType === "percent" ? `${coupon.discountValue}%` : formatCurrency(coupon.discountValue)}</td>
                  <td>{formatCurrency(coupon.minOrderAmount)}</td>
                  <td>{coupon.usedCount}{coupon.maxUses ? ` / ${coupon.maxUses}` : ""}</td>
                  <td>{formatDate(coupon.expiresAt)}</td>
                  <td><StatusLabel status={coupon.isActive ? "active" : "archived"} /></td>
                  <td>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => void onToggle(coupon)} className="btn-ghost px-3 py-1.5">{coupon.isActive ? "Deactivate" : "Activate"}</button>
                      <button type="button" onClick={() => void onDelete(coupon)} className="btn-ghost px-3 py-1.5 text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No coupons yet" message="Create a coupon above. Coupons are validated on the server during checkout." />
      )}
    </div>
  );
}
