"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Mail, MapPin, ShieldAlert } from "lucide-react";
import { apiFetch, DEMO_MODE } from "@/lib/api";
import { useToast } from "@/contexts/toast";
import { Field } from "@/components/ui";

export function AboutPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">About PixelMart</p>
      <h1 className="section-title mt-2">A marketplace built by creators, for creators</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-slate-700">
        <p>
          PixelMart is a multi-vendor digital product marketplace where independent creators publish UI kits, design systems, website templates, 3D icon
          packs, typography and developer code starters.
        </p>
        <p>
          Buyers discover approved products with search, filters and AI recommendations, pay through server-verified checkout, and download private files
          instantly from their dashboard. Sellers keep 90% of every verified sale, with transparent sales and earnings reporting.
        </p>
        <p>Every product is reviewed before it appears publicly, and reviews can only be written by verified purchasers.</p>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/explore" className="btn-primary">Explore Products</Link>
        <Link href="/become-a-seller" className="btn-ghost">Become a Seller</Link>
      </div>
    </section>
  );
}

export function ContactPage() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") || "").trim(),
      email: String(form.get("email") || "").trim(),
      subject: String(form.get("subject") || "").trim(),
      message: String(form.get("message") || "").trim(),
    };
    if (!payload.name || !payload.email.includes("@") || payload.message.length < 10) {
      toast.error("Enter your name, a valid email and a message of at least 10 characters.");
      return;
    }
    setBusy(true);
    try {
      if (!DEMO_MODE) {
        await apiFetch("/api/public/contact", { method: "POST", body: JSON.stringify(payload) });
      }
      setSent(true);
      toast.success("Message sent. We reply within 2 business days.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Message could not be sent.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Contact</p>
        <h1 className="section-title mt-2">Talk to PixelMart support</h1>
        <p className="mt-3 leading-relaxed text-slate-600">Questions about an order, a download or selling on PixelMart? Send a message and include your order ID if you have one.</p>
        <ul className="mt-6 space-y-3 text-sm text-slate-700">
          <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-indigo-600" /> support@pixelmart.example</li>
          <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-indigo-600" /> Sylhet, Bangladesh</li>
        </ul>
      </div>
      {sent ? (
        <div className="card flex flex-col items-center justify-center p-10 text-center">
          <CheckCircle2 className="h-12 w-12 text-emerald-500" />
          <h2 className="mt-3 text-xl font-extrabold text-slate-900">Message received</h2>
          <p className="mt-1 text-sm text-slate-600">We reply within 2 business days.</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="card space-y-4 p-6">
          <Field label="Your name">
            <input name="name" className="input" required placeholder="Full name" />
          </Field>
          <Field label="Email">
            <input name="email" type="email" className="input" required placeholder="you@example.com" />
          </Field>
          <Field label="Subject">
            <input name="subject" className="input" placeholder="Order help, seller question…" />
          </Field>
          <Field label="Message">
            <textarea name="message" className="input min-h-32" required placeholder="How can we help?" />
          </Field>
          <button type="submit" disabled={busy} className="btn-primary w-full py-3">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Send Message
          </button>
        </form>
      )}
    </section>
  );
}

function LegalPage({ title, sections }: { title: string; sections: { heading: string; body: string }[] }) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="section-title">{title}</h1>
      <p className="mt-2 text-sm text-slate-500">Last updated: January 1, 2027</p>
      <div className="mt-8 space-y-7">
        {sections.map((section) => (
          <article key={section.heading}>
            <h2 className="text-lg font-extrabold text-slate-900">{section.heading}</h2>
            <p className="mt-2 leading-relaxed text-slate-700">{section.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      sections={[
        { heading: "Information we collect", body: "Account name, email and profile photo; order and payment status from our payment provider; product, review and seller application content you submit. Card details are processed by the payment provider and never stored on PixelMart." },
        { heading: "How we use information", body: "To operate accounts, verify payments, deliver private downloads, moderate products and reviews, calculate seller earnings, and respond to support messages." },
        { heading: "Downloads and security", body: "Digital product files are stored privately and released only to the buyer who completed a verified purchase. Sessions are verified by the server on every protected request." },
        { heading: "Your choices", body: "You can update your profile information from your dashboard. Contact support to request account help or data removal, subject to order records we must retain." },
      ]}
    />
  );
}

export function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      sections={[
        { heading: "Marketplace role", body: "PixelMart connects independent creators (sellers) with buyers of digital products. Each seller is responsible for the products they publish and the rights to sell them." },
        { heading: "Purchases and downloads", body: "A purchase is complete only after the server verifies payment. Downloads are licensed for the buyer's own use unless a product page states a wider licence. Redistribution of purchased files is not permitted." },
        { heading: "Seller rules", body: "Products start in Pending moderation and must be approved before public sale. Sellers earn 90% of each verified sale; PixelMart retains a 10% platform commission. Sellers must not review their own products." },
        { heading: "Reviews and conduct", body: "Reviews must come from verified purchases and describe real experience. PixelMart may remove reviews or block accounts that violate platform rules." },
        { heading: "Refunds", body: "Because digital files are delivered instantly, refunds are reviewed case by case for duplicate charges, broken files, or products materially different from their description." },
      ]}
    />
  );
}

export function UnauthorizedPage() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <ShieldAlert className="h-12 w-12 text-red-500" />
      <p className="mt-4 text-sm font-bold uppercase tracking-widest text-red-600">403 Unauthorized</p>
      <h1 className="mt-1 text-3xl font-extrabold text-slate-900">You do not have access to this page</h1>
      <p className="mt-2 text-slate-600">Your account role does not allow this dashboard area. If you believe this is a mistake, contact support.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="btn-primary">Go Home</Link>
        <Link href="/login" className="btn-ghost">Login with another account</Link>
      </div>
    </section>
  );
}
