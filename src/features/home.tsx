"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Download, LayoutGrid, Lock, Search, ShieldCheck, Sparkles, Star, Store, TrendingUp } from "lucide-react";
import { apiFetch, DEMO_MODE } from "@/lib/api";
import { demoHome } from "@/lib/demo";
import type { CategoryDTO, ProductDTO, ReviewDTO } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { Avatar, EmptyState, SafeImage, SkeletonCards, Stars } from "@/components/ui";

interface FeaturedCreator {
  id: string;
  name: string;
  image?: string | null;
  storeName: string;
  storeBio: string;
  isVerifiedSeller: boolean;
  publishedCount: number;
  totalSales: number;
  averageRating: number;
}

interface HomePayload {
  featuredProducts: ProductDTO[];
  trendingProducts: ProductDTO[];
  recentProducts: ProductDTO[];
  featuredCreators: FeaturedCreator[];
  reviews: ReviewDTO[];
  categories: CategoryDTO[];
  stats: { totalProducts: number; totalSales: number; averageRating: number; totalCreators: number };
}

export function SearchBar({ initial = "", autoFocus = false }: { initial?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState(initial);
  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const keyword = query.trim();
    router.push(keyword ? `/explore?search=${encodeURIComponent(keyword)}` : "/explore");
  }
  return (
    <form onSubmit={onSubmit} role="search" className="flex w-full max-w-2xl items-center gap-2 rounded-2xl bg-white p-2 shadow-lg">
      <Search className="ml-2 h-5 w-5 shrink-0 text-slate-400" />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoFocus={autoFocus}
        placeholder="Search UI kits, templates, creators, file types…"
        aria-label="Search products"
        className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 sm:text-base"
      />
      <button type="submit" className="btn-primary shrink-0">
        Search
      </button>
    </form>
  );
}

function SectionHeading({ eyebrow, title, href }: { eyebrow: string; title: string; href?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">{eyebrow}</p>
        <h2 className="section-title mt-1">{title}</h2>
      </div>
      {href ? (
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-bold text-indigo-700 hover:underline">
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}

export function HomePage() {
  const [data, setData] = useState<HomePayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (DEMO_MODE) {
      setData(demoHome);
      return;
    }
    apiFetch<HomePayload>("/api/public/home")
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load homepage."));
  }, []);

  return (
    <>
      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-400">
              <Sparkles className="h-3.5 w-3.5" /> Digital product marketplace
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Design assets that ship your next product <span className="text-amber-400">faster.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Discover UI kits, design systems, website templates, 3D icons and code starters from independent creators. Secure checkout, instant download.
            </p>
            <div className="mt-7">
              <SearchBar />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/explore" className="btn-accent px-6 py-3">
                Explore Products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/ai-finder" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                <Sparkles className="h-4 w-4" /> AI Product Finder
              </Link>
            </div>
            {data ? (
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-slate-400">Products</dt>
                  <dd className="text-2xl font-extrabold">{data.stats.totalProducts}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-slate-400">Sales</dt>
                  <dd className="text-2xl font-extrabold">{data.stats.totalSales}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-slate-400">Avg rating</dt>
                  <dd className="flex items-center gap-1 text-2xl font-extrabold">
                    {data.stats.averageRating.toFixed(1)} <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                  </dd>
                </div>
              </dl>
            ) : null}
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.55 }} className="relative">
            <SafeImage src="/images/hero_marketplace_showcase_1797525489014.jpg" alt="PixelMart digital asset showcase" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-2xl" />
            <div className="absolute -bottom-4 left-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-slate-900 shadow-xl">
              <span className="rounded-xl bg-emerald-100 p-2 text-emerald-700">
                <Download className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold">Instant download</p>
                <p className="text-xs text-slate-500">Private files after verified payment</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {error ? (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <EmptyState title="Marketplace data could not be loaded" message={error} />
        </section>
      ) : !data ? (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <SkeletonCards />
        </section>
      ) : (
        <>
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <SectionHeading eyebrow="Categories" title="Browse by asset type" />
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
              {data.categories.map((category) => (
                <Link key={category.id} href={`/explore?category=${category.slug}`} className="card group p-5 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md">
                  <LayoutGrid className="h-6 w-6 text-indigo-600" />
                  <h3 className="mt-3 font-bold text-slate-900 group-hover:text-indigo-700">{category.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{category.description}</p>
                  <p className="mt-2 text-xs font-semibold text-slate-500">{category.productCount} products</p>
                </Link>
              ))}
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
            <SectionHeading eyebrow="Hand-picked" title="Featured Products" href="/explore" />
            {data.featuredProducts.length ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {data.featuredProducts.slice(0, 6).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <EmptyState title="No featured products yet" message="Approved products will appear here as creators publish them." />
            )}
          </section>

          <section className="bg-white py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <SectionHeading eyebrow="Popular now" title="Trending Products" href="/explore?sort=best-selling" />
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {data.trendingProducts.slice(0, 4).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <SectionHeading eyebrow="Creators" title="Featured Creators" />
            <div className="grid gap-5 md:grid-cols-3">
              {data.featuredCreators.map((creator) => (
                <article key={creator.id} className="card p-6 text-center">
                  <div className="flex justify-center">
                    <Avatar name={creator.name} image={creator.image} size="h-16 w-16" />
                  </div>
                  <h3 className="mt-3 flex items-center justify-center gap-1 font-bold text-slate-900">
                    {creator.storeName || creator.name}
                    {creator.isVerifiedSeller ? <BadgeCheck className="h-4 w-4 text-indigo-600" aria-label="Verified seller" /> : null}
                  </h3>
                  <p className="mt-1 line-clamp-2 min-h-10 text-sm text-slate-600">{creator.storeBio}</p>
                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    {creator.publishedCount} products · {creator.totalSales} sales · {creator.averageRating.toFixed(1)} rating
                  </p>
                  <Link href={`/creators/${creator.id}`} className="btn-ghost mt-4">
                    View Store
                  </Link>
                </article>
              ))}
            </div>
          </section>

          <section className="bg-slate-950 py-14 text-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-400">Why PixelMart</p>
              <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Built for buyers and creators</h2>
              <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                {[
                  { icon: ShieldCheck, title: "Secure purchases", text: "Payments are initiated and verified by the server before any download is released." },
                  { icon: Download, title: "Instant downloads", text: "Private product files unlock in your buyer dashboard right after verified payment." },
                  { icon: Store, title: "Creator-friendly selling", text: "Sellers keep 90% of every sale with clear sales and earnings reporting." },
                  { icon: Lock, title: "Transparent products", text: "File type, size, tags, ratings and verified reviews are shown before you buy." },
                ].map((item) => (
                  <article key={item.title} className="rounded-2xl bg-white/5 p-6">
                    <item.icon className="h-7 w-7 text-amber-400" />
                    <h3 className="mt-3 font-bold">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-300">{item.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <SectionHeading eyebrow="Fresh drops" title="Recently Added" href="/explore?sort=recent" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {data.recentProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>

          <section className="bg-white py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <SectionHeading eyebrow="Verified buyers" title="Customer Reviews" />
              {data.reviews.length ? (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                  {data.reviews.slice(0, 4).map((review) => (
                    <article key={review.id} className="card flex h-full flex-col p-5">
                      <Stars rating={review.rating} />
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-700">“{review.comment}”</p>
                      <footer className="mt-4 flex items-center gap-3">
                        <Avatar name={review.buyerName} image={review.buyerImage} size="h-9 w-9" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">{review.buyerName}</p>
                          {review.productSlug ? (
                            <Link href={`/products/${review.productSlug}`} className="block truncate text-xs font-medium text-indigo-700 hover:underline">
                              {review.productTitle}
                            </Link>
                          ) : null}
                        </div>
                      </footer>
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState title="No reviews yet" message="Verified buyer reviews will appear here after purchases." />
              )}
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="grid gap-5 lg:grid-cols-2">
              <article className="rounded-3xl bg-indigo-600 p-8 text-white">
                <TrendingUp className="h-8 w-8 text-amber-400" />
                <h2 className="mt-3 text-2xl font-extrabold">How it works</h2>
                <ol className="mt-4 space-y-2 text-sm leading-relaxed text-indigo-100">
                  <li>1. Discover approved products with search, filters and AI recommendations.</li>
                  <li>2. Pay securely — the server verifies every payment.</li>
                  <li>3. Download private files instantly from your buyer dashboard.</li>
                </ol>
              </article>
              <article className="rounded-3xl bg-amber-400 p-8 text-slate-900">
                <Store className="h-8 w-8" />
                <h2 className="mt-3 text-2xl font-extrabold">Sell your digital products</h2>
                <p className="mt-3 text-sm leading-relaxed">
                  Apply as a seller, publish UI kits, templates and code starters, and keep 90% of every verified sale.
                </p>
                <Link href="/become-a-seller" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800">
                  Become a Seller <ArrowRight className="h-4 w-4" />
                </Link>
              </article>
            </div>
          </section>
        </>
      )}
    </>
  );
}
