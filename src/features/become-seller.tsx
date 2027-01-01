"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { BadgeCheck, Clock, Loader2, Store, XCircle } from "lucide-react";
import { apiFetch, DEMO_MODE, formatDate } from "@/lib/api";
import type { SellerApplicationDTO } from "@/lib/types";
import { useAuth } from "@/contexts/auth";
import { useToast } from "@/contexts/toast";
import { Field, PageLoader, StatusLabel } from "@/components/ui";

export function BecomeSellerPage() {
  const { user, isLoading } = useAuth();
  const toast = useToast();
  const [application, setApplication] = useState<SellerApplicationDTO | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!user || user.role !== "buyer") {
      setLoaded(true);
      return;
    }
    if (DEMO_MODE) {
      setLoaded(true);
      return;
    }
    try {
      const data = await apiFetch<{ application: SellerApplicationDTO | null }>("/api/buyer/seller-application");
      setApplication(data.application);
    } catch {
      setApplication(null);
    } finally {
      setLoaded(true);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      storeName: String(form.get("storeName") || "").trim(),
      storeDescription: String(form.get("storeDescription") || "").trim(),
      portfolioUrl: String(form.get("portfolioUrl") || "").trim() || null,
      specialties: String(form.get("specialties") || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      experienceYears: Number(form.get("experienceYears") || 0) || undefined,
    };
    if (payload.storeName.length < 2) {
      toast.error("Store name must be at least 2 characters.");
      return;
    }
    if (payload.storeDescription.length < 20) {
      toast.error("Store description must be at least 20 characters.");
      return;
    }
    setBusy(true);
    try {
      if (DEMO_MODE) {
        setApplication({
          id: "demo-application",
          userId: user?.id || "demo",
          storeName: payload.storeName,
          storeDescription: payload.storeDescription,
          portfolioUrl: payload.portfolioUrl,
          specialties: payload.specialties,
          experienceYears: payload.experienceYears,
          status: "pending",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      } else {
        const data = await apiFetch<{ application: SellerApplicationDTO }>("/api/buyer/seller-application", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setApplication(data.application);
      }
      toast.success("Seller application submitted. An admin will review it.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Application could not be submitted.");
    } finally {
      setBusy(false);
    }
  }

  if (isLoading || !loaded) return <PageLoader label="Checking your account…" />;

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Become a Seller</p>
          <h1 className="section-title mt-2">Sell digital products on PixelMart</h1>
          <p className="mt-3 leading-relaxed text-slate-600">
            Publish UI kits, templates, icons and code starters. Products are reviewed before going public, and you keep 90% of every verified sale.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-slate-700">
            <li className="flex gap-2"><Store className="h-5 w-5 shrink-0 text-indigo-600" /> Your own storefront and creator profile</li>
            <li className="flex gap-2"><BadgeCheck className="h-5 w-5 shrink-0 text-indigo-600" /> Verified seller badge after approval</li>
            <li className="flex gap-2"><Clock className="h-5 w-5 shrink-0 text-indigo-600" /> Sales, earnings and review dashboards with real data</li>
          </ul>
        </div>

        <div>
          {!user ? (
            <div className="card p-8 text-center">
              <Store className="mx-auto h-10 w-10 text-indigo-600" />
              <h2 className="mt-3 text-xl font-extrabold text-slate-900">Login to apply</h2>
              <p className="mt-1 text-sm text-slate-600">Seller applications are available to logged-in Buyers.</p>
              <div className="mt-5 flex justify-center gap-3">
                <Link href="/login?next=/become-a-seller" className="btn-primary">Login</Link>
                <Link href="/register?next=/become-a-seller" className="btn-ghost">Register</Link>
              </div>
            </div>
          ) : user.role === "seller" ? (
            <div className="card p-8 text-center">
              <BadgeCheck className="mx-auto h-10 w-10 text-emerald-500" />
              <h2 className="mt-3 text-xl font-extrabold text-slate-900">You are an approved Seller</h2>
              <p className="mt-1 text-sm text-slate-600">Manage products, sales and earnings from your Seller Studio.</p>
              <Link href="/dashboard/seller" className="btn-primary mt-5">Open Seller Dashboard</Link>
            </div>
          ) : user.role === "admin" ? (
            <div className="card p-8 text-center">
              <h2 className="text-xl font-extrabold text-slate-900">Admins review seller applications</h2>
              <Link href="/dashboard/admin/sellers" className="btn-primary mt-5">Review Applications</Link>
            </div>
          ) : application ? (
            <div className="card p-8">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold text-slate-900">Application status</h2>
                <StatusLabel status={application.status} />
              </div>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Store name</dt><dd className="font-semibold text-slate-900">{application.storeName}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Submitted</dt><dd className="font-semibold text-slate-900">{formatDate(application.createdAt)}</dd></div>
                {application.specialties?.length ? (
                  <div className="flex justify-between gap-4"><dt className="text-slate-500">Specialties</dt><dd className="text-right font-semibold text-slate-900">{application.specialties.join(", ")}</dd></div>
                ) : null}
              </dl>
              {application.status === "pending" ? (
                <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Your application is pending admin review. Seller Dashboard access opens automatically after approval.</p>
              ) : application.status === "rejected" ? (
                <p className="mt-5 flex gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  <XCircle className="h-5 w-5 shrink-0" />
                  {application.adminNote || "Your application was rejected. Update your store details and contact support before reapplying."}
                </p>
              ) : (
                <p className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Approved — refresh your session to open the Seller Dashboard.</p>
              )}
            </div>
          ) : (
            <form onSubmit={onSubmit} className="card space-y-4 p-6 sm:p-8">
              <h2 className="text-xl font-extrabold text-slate-900">Seller application</h2>
              <Field label="Store Name">
                <input name="storeName" className="input" required placeholder="e.g. Pixel Studio" />
              </Field>
              <Field label="Store Description" hint="At least 20 characters. What will you sell, and who is it for?">
                <textarea name="storeDescription" className="input min-h-28" required placeholder="Premium UI kits and design systems for product teams…" />
              </Field>
              <Field label="Portfolio URL (optional)">
                <input name="portfolioUrl" type="url" className="input" placeholder="https://your-portfolio.example" />
              </Field>
              <Field label="Specialties (comma separated)">
                <input name="specialties" className="input" placeholder="UI kits, Figma, React templates" />
              </Field>
              <Field label="Experience (years)">
                <input name="experienceYears" type="number" min="0" max="60" className="input" placeholder="2" />
              </Field>
              <button type="submit" disabled={busy} className="btn-primary w-full py-3">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Submit Application
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
