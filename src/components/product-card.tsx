"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeCheck, Heart, ShoppingCart } from "lucide-react";
import { formatCurrency } from "@/lib/api";
import type { ProductDTO } from "@/lib/types";
import { useAuth } from "@/contexts/auth";
import { useCart } from "@/contexts/cart";
import { useToast } from "@/contexts/toast";
import { SafeImage, Stars } from "./ui";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { user, isWishlisted, toggleWishlist } = useAuth();
  const { addToCart, isInCart, setDrawerOpen } = useCart();
  const toast = useToast();
  const sellerName = product.seller?.storeName || product.seller?.name || "PixelMart creator";
  const wished = isWishlisted(product.id);

  async function onWishlist() {
    if (!user) {
      toast.error("Login to save products to your wishlist.");
      return;
    }
    try {
      const saved = await toggleWishlist(product.id);
      toast.success(saved ? "Saved to wishlist." : "Removed from wishlist.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Wishlist update failed.");
    }
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35 }}
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg"
    >
      <div className="relative">
        <Link href={`/products/${product.slug}`} aria-label={`View ${product.title}`}>
          <SafeImage src={product.thumbnailUrl} alt={product.title} className="aspect-[4/3] w-full object-cover" />
        </Link>
        {product.discountPrice ? (
          <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-slate-900">
            {Math.round((1 - product.discountPrice / product.regularPrice) * 100)}% off
          </span>
        ) : null}
        <button
          type="button"
          onClick={onWishlist}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 rounded-full bg-white/95 p-2 shadow transition hover:scale-105"
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-red-500 text-red-500" : "text-slate-600"}`} />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold uppercase tracking-wide text-indigo-600">{product.categoryName}</span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">{product.fileType}</span>
        </div>
        <h3 className="line-clamp-2 min-h-12 font-bold leading-snug text-slate-900">
          <Link href={`/products/${product.slug}`} className="hover:text-indigo-700">
            {product.title}
          </Link>
        </h3>
        <p className="flex items-center gap-1 text-sm text-slate-600">
          by{" "}
          <Link href={`/creators/${product.sellerId}`} className="font-medium hover:text-indigo-700">
            {sellerName}
          </Link>
          {product.seller?.isVerifiedSeller ? <BadgeCheck className="h-4 w-4 text-indigo-600" aria-label="Verified seller" /> : null}
        </p>
        <p className="flex items-center gap-2 text-sm text-slate-600">
          <Stars rating={product.averageRating} />
          <span>
            {product.averageRating.toFixed(1)} ({product.reviewCount})
          </span>
          <span aria-hidden="true">·</span>
          <span>{product.totalSales} sales</span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <p>
            <span className="text-xl font-extrabold text-slate-900">{formatCurrency(product.effectivePrice)}</span>
            {product.discountPrice ? <span className="ml-2 text-sm text-slate-500 line-through">{formatCurrency(product.regularPrice)}</span> : null}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/products/${product.slug}`} className="btn-primary flex-1">
            View Details
          </Link>
          <button
            type="button"
            aria-label={isInCart(product.id) ? "Already in cart" : "Add to cart"}
            onClick={() => {
              addToCart(product);
              setDrawerOpen(true);
              toast.success(isInCart(product.id) ? "Already in your cart." : "Added to cart.");
            }}
            className="btn-ghost px-3"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
