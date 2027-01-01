"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { apiFetch, DEMO_MODE } from "@/lib/api";
import { demoProducts } from "@/lib/demo";
import type { AIRecommendationResponse } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { EmptyState } from "@/components/ui";

const EXAMPLES = [
  "A dashboard UI kit for a SaaS analytics product",
  "Figma template for a portfolio website under $60",
  "3D icons for a finance app",
  "Code starter to launch a Next.js marketplace",
];

export function AIFinderPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<AIRecommendationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setError("Describe what you are looking for in at least 3 characters.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (DEMO_MODE) {
        setResult({
          query: trimmed,
          summary: "Demo preview recommendations from labelled sample data. In production the AI API runs on the Express server and only recommends approved marketplace products.",
          recommendations: demoProducts.slice(0, 3).map((product) => ({
            product,
            matchReason: "Sample match reason shown in demo preview mode.",
            fitScoreLabel: "Strong match",
          })),
        });
        return;
      }
      const data = await apiFetch<AIRecommendationResponse>("/api/ai/recommendations", {
        method: "POST",
        body: JSON.stringify({ query: trimmed }),
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI recommendations are unavailable right now. Try Explore instead.");
      setResult(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-3xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold uppercase tracking-widest text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" /> AI Product Finder
        </p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Describe it. PixelMart finds it.</h1>
        <p className="mt-3 text-slate-600">
          Tell the AI what you are building and your budget. Recommendations come only from approved products in the marketplace.
        </p>
        <form onSubmit={onSubmit} className="card mt-7 flex flex-col gap-2 p-2 sm:flex-row">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. A dark dashboard UI kit for fintech under $80"
            aria-label="Describe the product you need"
            className="min-w-0 flex-1 rounded-xl px-4 py-3 text-sm outline-none sm:text-base"
          />
          <button type="submit" disabled={busy} className="btn-primary shrink-0 px-6 py-3">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {busy ? "Finding matches…" : "Find Products"}
          </button>
        </form>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {EXAMPLES.map((example) => (
            <button key={example} type="button" onClick={() => setQuery(example)} className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700">
              {example}
            </button>
          ))}
        </div>
      </div>

      {busy ? (
        <div className="mt-12 flex flex-col items-center gap-3 text-slate-600" role="status">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          <p className="text-sm font-medium">AI is matching approved products to your request…</p>
        </div>
      ) : error ? (
        <div className="mx-auto mt-12 max-w-2xl">
          <EmptyState title="AI finder could not complete that search" message={error} />
        </div>
      ) : result ? (
        <div className="mt-12">
          <div className="card p-6">
            <h2 className="font-extrabold text-slate-900">Recommendations for “{result.query}”</h2>
            <p className="mt-2 leading-relaxed text-slate-700">{result.summary}</p>
          </div>
          {result.recommendations.length ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {result.recommendations.map((item) => (
                <div key={item.product.id} className="flex flex-col gap-3">
                  <ProductCard product={item.product} />
                  <div className="card p-4">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">{item.fitScoreLabel}</span>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">{item.matchReason}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <EmptyState title="No matching products found" message="Try describing the asset type, style or budget differently." />
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
