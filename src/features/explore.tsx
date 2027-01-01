"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { apiFetch, DEMO_MODE } from "@/lib/api";
import { demoCategories, demoProducts } from "@/lib/demo";
import type { CategoryDTO, PaginatedResponse, ProductDTO } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { EmptyState, PaginationBar, SkeletonCards } from "@/components/ui";

interface ExploreResponse extends PaginatedResponse<ProductDTO> {
  fileTypes?: string[];
}

const SORTS = [
  { value: "recent", label: "Recently Added" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "best-selling", label: "Best Selling / Most Popular" },
];

export function ExplorePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryDTO[]>(DEMO_MODE ? demoCategories : []);
  const [data, setData] = useState<ExploreResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(searchParams.get("search") || "");

  const buildQuery = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      return params.toString();
    },
    [searchParams],
  );

  const update = useCallback(
    (updates: Record<string, string | null>) => {
      const qs = buildQuery({ page: "1", ...updates });
      router.push(qs ? `/explore?${qs}` : "/explore");
    },
    [buildQuery, router],
  );

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    if (DEMO_MODE) return;
    apiFetch<CategoryDTO[]>("/api/public/categories").then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setError(null);
    if (DEMO_MODE) {
      const keyword = (searchParams.get("search") || "").toLowerCase();
      const category = searchParams.get("category") || "";
      const minPrice = Number(searchParams.get("minPrice") || 0);
      const maxPrice = Number(searchParams.get("maxPrice") || Infinity);
      const minRating = Number(searchParams.get("minRating") || 0);
      const fileType = searchParams.get("fileType") || "";
      const sort = searchParams.get("sort") || "recent";
      const page = Math.max(1, Number(searchParams.get("page") || 1));
      const pageSize = 9;
      let items = demoProducts.filter(
        (p) =>
          (!keyword || `${p.title} ${p.shortDescription} ${p.tags.join(" ")}`.toLowerCase().includes(keyword)) &&
          (!category || p.categorySlug === category) &&
          p.effectivePrice >= minPrice &&
          p.effectivePrice <= maxPrice &&
          p.averageRating >= minRating &&
          (!fileType || p.fileType === fileType),
      );
      if (sort === "price-asc") items = [...items].sort((a, b) => a.effectivePrice - b.effectivePrice);
      if (sort === "price-desc") items = [...items].sort((a, b) => b.effectivePrice - a.effectivePrice);
      if (sort === "best-selling") items = [...items].sort((a, b) => b.totalSales - a.totalSales);
      setData({
        items: items.slice((page - 1) * pageSize, page * pageSize),
        totalCount: items.length,
        currentPage: page,
        totalPages: Math.max(1, Math.ceil(items.length / pageSize)),
        pageSize,
        fileTypes: [...new Set(demoProducts.map((p) => p.fileType))],
      });
      return;
    }
    const qs = searchParams.toString();
    apiFetch<ExploreResponse>(`/api/public/products${qs ? `?${qs}` : ""}`)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load products."));
  }, [searchParams]);

  function onSearch(event: FormEvent) {
    event.preventDefault();
    update({ search: search.trim() || null });
  }

  const page = Number(searchParams.get("page") || 1);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Marketplace</p>
      <h1 className="section-title mt-1">Explore Products</h1>
      <p className="mt-2 max-w-2xl text-slate-600">Search, filter, sort and paginate approved digital products. All filtering happens on the server.</p>

      <form onSubmit={onSearch} role="search" className="card mt-6 flex items-center gap-2 p-2">
        <Search className="ml-2 h-5 w-5 shrink-0 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, description or tag…" aria-label="Search products" className="min-w-0 flex-1 bg-transparent text-sm outline-none sm:text-base" />
        <button type="submit" className="btn-primary shrink-0">
          Search
        </button>
      </form>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="card h-fit p-5" aria-label="Product filters">
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <SlidersHorizontal className="h-4 w-4 text-indigo-600" /> Filters
          </h2>
          <div className="mt-4 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Category</span>
              <select className="input" value={searchParams.get("category") || ""} onChange={(e) => update({ category: e.target.value || null })}>
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Min price</span>
                <input type="number" min="0" className="input" defaultValue={searchParams.get("minPrice") || ""} onBlur={(e) => update({ minPrice: e.target.value || null })} placeholder="0" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Max price</span>
                <input type="number" min="0" className="input" defaultValue={searchParams.get("maxPrice") || ""} onBlur={(e) => update({ maxPrice: e.target.value || null })} placeholder="Any" />
              </label>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Minimum rating</span>
              <select className="input" value={searchParams.get("minRating") || ""} onChange={(e) => update({ minRating: e.target.value || null })}>
                <option value="">Any rating</option>
                <option value="4.5">4.5 &amp; up</option>
                <option value="4">4.0 &amp; up</option>
                <option value="3">3.0 &amp; up</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">File type</span>
              <select className="input" value={searchParams.get("fileType") || ""} onChange={(e) => update({ fileType: e.target.value || null })}>
                <option value="">All file types</option>
                {(data?.fileTypes?.length ? data.fileTypes : ["ZIP", "Figma", "PNG", "PDF"]).map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Sort by</span>
              <select className="input" value={searchParams.get("sort") || "recent"} onChange={(e) => update({ sort: e.target.value })}>
                {SORTS.map((sort) => (
                  <option key={sort.value} value={sort.value}>
                    {sort.label}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={() => router.push("/explore")} className="btn-ghost w-full">
              <RotateCcw className="h-4 w-4" /> Reset filters
            </button>
          </div>
        </aside>

        <div>
          {error ? (
            <EmptyState title="Products could not be loaded" message={error} />
          ) : !data ? (
            <SkeletonCards />
          ) : data.items.length === 0 ? (
            <EmptyState
              title="No products match your search"
              message="Try a different keyword or clear the filters to see every approved product."
              action={
                <button type="button" onClick={() => router.push("/explore")} className="btn-primary mt-2">
                  Clear search and filters
                </button>
              }
            />
          ) : (
            <>
              <p className="mb-4 text-sm text-slate-600">
                Showing <strong className="text-slate-900">{data.items.length}</strong> of <strong className="text-slate-900">{data.totalCount}</strong> approved products
              </p>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {data.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <PaginationBar
                page={page}
                totalPages={data.totalPages}
                totalCount={data.totalCount}
                onPage={(next) => router.push(`/explore?${buildQuery({ page: String(next) })}`)}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
