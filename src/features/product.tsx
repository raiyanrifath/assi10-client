"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { BadgeCheck, CalendarClock, Download, FileArchive, Heart, Loader2, ShieldCheck, ShoppingCart, Star, Tag, Trash2, Zap } from "lucide-react";
import { apiFetch, DEMO_MODE, formatCurrency, formatDate } from "@/lib/api";
import { demoProducts, demoReviews } from "@/lib/demo";
import type { ProductDTO, ReviewDTO } from "@/lib/types";
import { useAuth } from "@/contexts/auth";
import { useCart } from "@/contexts/cart";
import { useToast } from "@/contexts/toast";
import { ProductCard } from "@/components/product-card";
import { Avatar, EmptyState, PageLoader, SafeImage, Stars } from "@/components/ui";

interface ProductDetailsPayload {
  product: ProductDTO;
  reviews: ReviewDTO[];
  relatedProducts: ProductDTO[];
  viewerContext: { hasPurchased: boolean; canReview: boolean; userReview: ReviewDTO | null };
}

export function ProductDetailsPage({ slug }: { slug: string }) {
  const [data, setData] = useState<ProductDetailsPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const { user, isWishlisted, toggleWishlist } = useAuth();
  const { addToCart, isInCart, setDrawerOpen } = useCart();
  const toast = useToast();
  const router = useRouter();

  const load = useCallback(() => {
    if (DEMO_MODE) {
      const product = demoProducts.find((p) => p.slug === slug) || demoProducts[0];
      setData({
        product,
        reviews: demoReviews.filter((r) => r.productId === product.id),
        relatedProducts: demoProducts.filter((p) => p.id !== product.id).slice(0, 3),
        viewerContext: { hasPurchased: false, canReview: false, userReview: null },
      });
      return;
    }
    apiFetch<ProductDetailsPayload>(`/api/public/products/${encodeURIComponent(slug)}`)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Product could not be loaded."));
  }, [slug]);

  useEffect(load, [load]);

  if (error) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState title="Product not available" message={error} action={<Link href="/explore" className="btn-primary mt-2">Explore Products</Link>} />
      </section>
    );
  }
  if (!data) return <PageLoader label="Loading product…" />;

  const { product, reviews, relatedProducts, viewerContext } = data;
  const sellerName = product.seller?.storeName || product.seller?.name || "PixelMart creator";
  const previews = product.previewImages?.length ? product.previewImages : [product.thumbnailUrl];
  const activePreview = preview || product.thumbnailUrl;
  const discount = product.regularPrice - product.effectivePrice;

  function requireLogin(next: string) {
    router.push(`/login?next=${encodeURIComponent(next)}`);
  }

  function onAddToCart() {
    addToCart(product);
    toast.success(isInCart(product.id) ? "Already in your cart." : "Added to cart.");
    setDrawerOpen(true);
  }

  function onBuyNow() {
    addToCart(product);
    if (!user) requireLogin("/checkout");
    else router.push("/checkout");
  }

  async function onWishlist() {
    if (!user) {
      requireLogin(`/products/${product.slug}`);
      return;
    }
    try {
      const saved = await toggleWishlist(product.id);
      toast.success(saved ? "Saved to wishlist." : "Removed from wishlist.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Wishlist update failed.");
    }
  }

  async function onReviewSubmit(event: FormEvent) {
    event.preventDefault();
    if (comment.trim().length < 3) {
      toast.error("Write at least 3 characters in your review.");
      return;
    }
    setBusy(true);
    try {
      if (viewerContext.userReview) {
        await apiFetch(`/api/buyer/reviews/${viewerContext.userReview.id}`, { method: "PATCH", body: JSON.stringify({ rating, comment: comment.trim() }) });
        toast.success("Review updated.");
      } else {
        await apiFetch(`/api/buyer/reviews/${product.id}`, { method: "POST", body: JSON.stringify({ rating, comment: comment.trim() }) });
        toast.success("Review published.");
      }
      setComment("");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Review could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function onReviewDelete() {
    if (!viewerContext.userReview) return;
    setBusy(true);
    try {
      await apiFetch(`/api/buyer/reviews/${viewerContext.userReview.id}`, { method: "DELETE" });
      toast.success("Review deleted.");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Review could not be deleted.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-600">
        <Link href="/" className="hover:text-indigo-700">Home</Link> <span aria-hidden="true">/</span>{" "}
        <Link href="/explore" className="hover:text-indigo-700">Explore</Link> <span aria-hidden="true">/</span>{" "}
        <span className="font-semibold text-slate-900">{product.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <SafeImage src={activePreview} alt={product.title} className="aspect-[4/3] w-full rounded-3xl object-cover shadow-sm" />
          {previews.length > 1 ? (
            <div className="mt-3 flex gap-3">
              {previews.map((src) => (
                <button key={src} type="button" onClick={() => setPreview(src)} aria-label="Show preview image" className={`overflow-hidden rounded-xl border-2 ${activePreview === src ? "border-indigo-600" : "border-transparent"}`}>
                  <SafeImage src={src} alt="" className="h-16 w-24 object-cover" />
                </button>
              ))}
            </div>
          ) : null}
          <article className="card mt-8 p-6">
            <h2 className="text-xl font-extrabold text-slate-900">About this product</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-700">{product.fullDescription}</p>
            <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2"><FileArchive className="h-4 w-4 text-indigo-600" /> File type: <strong>{product.fileType}</strong></div>
              <div className="flex items-center gap-2"><Download className="h-4 w-4 text-indigo-600" /> File size: <strong>{product.fileSize}</strong></div>
              <div className="flex items-center gap-2"><CalendarClock className="h-4 w-4 text-indigo-600" /> Last updated: <strong>{formatDate(product.updatedAt)}</strong></div>
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-indigo-600" /> Private file, verified download</div>
            </dl>
            {product.tags?.length ? (
              <p className="mt-5 flex flex-wrap items-center gap-2">
                <Tag className="h-4 w-4 text-slate-500" />
                {product.tags.map((tag) => (
                  <Link key={tag} href={`/explore?search=${encodeURIComponent(tag)}`} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100">
                    {tag}
                  </Link>
                ))}
              </p>
            ) : null}
          </article>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">{product.categoryName}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{product.title}</h1>
          <p className="mt-3 text-slate-600">{product.shortDescription}</p>
          <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <Stars rating={product.averageRating} />
            <strong className="text-slate-900">{product.averageRating.toFixed(1)}</strong> ({product.reviewCount} reviews)
            <span aria-hidden="true">·</span> {product.totalSales} sales
          </p>
          <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
            by{" "}
            <Link href={`/creators/${product.sellerId}`} className="font-bold text-slate-900 hover:text-indigo-700">
              {sellerName}
            </Link>
            {product.seller?.isVerifiedSeller ? <BadgeCheck className="h-4 w-4 text-indigo-600" aria-label="Verified seller" /> : null}
          </p>

          <div className="card mt-6 p-6">
            <p className="flex items-end gap-3">
              <span className="text-4xl font-extrabold text-slate-900">{formatCurrency(product.effectivePrice)}</span>
              {product.discountPrice ? <span className="pb-1 text-lg text-slate-500 line-through">{formatCurrency(product.regularPrice)}</span> : null}
            </p>
            <dl className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-slate-600">Subtotal</dt><dd className="font-semibold">{formatCurrency(product.regularPrice)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-600">Discount</dt><dd className="font-semibold text-emerald-600">−{formatCurrency(discount)}</dd></div>
              <div className="flex justify-between text-base font-bold"><dt>Final amount</dt><dd>{formatCurrency(product.effectivePrice)}</dd></div>
            </dl>
            {viewerContext.hasPurchased ? (
              <Link href="/dashboard/buyer/purchases" className="btn-primary mt-5 w-full py-3">
                <Download className="h-4 w-4" /> You own this — download it
              </Link>
            ) : (
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <button type="button" onClick={onBuyNow} className="btn-accent py-3">
                  <Zap className="h-4 w-4" /> Buy Now
                </button>
                <button type="button" onClick={onAddToCart} className="btn-primary py-3">
                  <ShoppingCart className="h-4 w-4" /> Add to Cart
                </button>
              </div>
            )}
            <button type="button" onClick={onWishlist} className="btn-ghost mt-2 w-full">
              <Heart className={`h-4 w-4 ${isWishlisted(product.id) ? "fill-red-500 text-red-500" : ""}`} />
              {isWishlisted(product.id) ? "Saved to Wishlist" : "Add to Wishlist"}
            </button>
            {!user ? <p className="mt-3 text-center text-xs text-slate-500">Guests can browse freely. Purchasing requires login.</p> : null}
          </div>
        </div>
      </div>

      <section className="mt-14">
        <h2 className="section-title">Verified Buyer Reviews</h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            {reviews.length ? (
              reviews.map((review) => (
                <article key={review.id} className="card p-5">
                  <div className="flex items-center gap-3">
                    <Avatar name={review.buyerName} image={review.buyerImage} size="h-10 w-10" />
                    <div>
                      <p className="font-bold text-slate-900">{review.buyerName}</p>
                      <p className="text-xs text-slate-500">Verified purchase · {formatDate(review.createdAt)}</p>
                    </div>
                    <span className="ml-auto"><Stars rating={review.rating} /></span>
                  </div>
                  <p className="mt-3 leading-relaxed text-slate-700">{review.comment}</p>
                </article>
              ))
            ) : (
              <EmptyState title="No reviews yet" message="Verified purchasers can review this product after buying it." />
            )}
          </div>
          <aside className="card h-fit p-6">
            <h3 className="font-extrabold text-slate-900">{viewerContext.userReview ? "Update your review" : "Write a review"}</h3>
            {viewerContext.canReview || viewerContext.userReview ? (
              <form onSubmit={onReviewSubmit} className="mt-4 space-y-4">
                <div>
                  <span className="mb-1.5 block text-sm font-semibold">Your rating</span>
                  <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} stars`} onClick={() => setRating(n)}>
                        <Star className={`h-7 w-7 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  className="input min-h-28"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={viewerContext.userReview?.comment || "What did you think of this product?"}
                  aria-label="Review comment"
                  required
                />
                <button type="submit" disabled={busy} className="btn-primary w-full">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {viewerContext.userReview ? "Update Review" : "Publish Review"}
                </button>
                {viewerContext.userReview ? (
                  <button type="button" onClick={onReviewDelete} disabled={busy} className="btn-ghost w-full text-red-600">
                    <Trash2 className="h-4 w-4" /> Delete my review
                  </button>
                ) : null}
              </form>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Only buyers who purchased this product can review it. Sellers cannot review their own products.
              </p>
            )}
          </aside>
        </div>
      </section>

      {relatedProducts.length ? (
        <section className="mt-14">
          <h2 className="section-title">Related Products</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}

interface CreatorPayload {
  seller: { id: string; name: string; image?: string | null; storeName?: string | null; storeBio?: string | null; isVerifiedSeller: boolean; publishedCount?: number };
  products: ProductDTO[];
}

export function CreatorPage({ sellerId }: { sellerId: string }) {
  const [data, setData] = useState<CreatorPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (DEMO_MODE) {
      setData({
        seller: { id: sellerId, name: "Demo Creator", storeName: "Pixel Studio", storeBio: "Sample creator store shown in demo preview mode.", isVerifiedSeller: true, publishedCount: demoProducts.length },
        products: demoProducts,
      });
      return;
    }
    apiFetch<CreatorPayload>(`/api/public/sellers/${encodeURIComponent(sellerId)}`)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Creator could not be loaded."));
  }, [sellerId]);

  if (error) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState title="Creator not available" message={error} action={<Link href="/explore" className="btn-primary mt-2">Explore Products</Link>} />
      </section>
    );
  }
  if (!data) return <PageLoader label="Loading creator…" />;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="card flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:text-left">
        <Avatar name={data.seller.name} image={data.seller.image} size="h-20 w-20" />
        <div>
          <h1 className="flex items-center justify-center gap-2 text-3xl font-extrabold text-slate-900 sm:justify-start">
            {data.seller.storeName || data.seller.name}
            {data.seller.isVerifiedSeller ? <BadgeCheck className="h-6 w-6 text-indigo-600" aria-label="Verified seller" /> : null}
          </h1>
          <p className="mt-1 text-slate-600">{data.seller.storeBio || `Digital products by ${data.seller.name}.`}</p>
          <p className="mt-2 text-sm font-semibold text-slate-700">{data.seller.publishedCount ?? data.products.length} published products</p>
        </div>
      </div>
      <h2 className="section-title mt-10">Products by this creator</h2>
      {data.products.length ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState title="No published products yet" message="This creator has no approved products right now." />
        </div>
      )}
    </section>
  );
}
