"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ProductDTO } from "@/lib/types";

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  thumbnailUrl: string;
  sellerName: string;
  fileType: string;
  unitPrice: number;
  regularPrice: number;
}

interface CartValue {
  items: CartItem[];
  subtotal: number;
  regularSubtotal: number;
  isInCart: (productId: string) => boolean;
  addToCart: (product: ProductDTO) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}

const CartContext = createContext<CartValue | null>(null);
const STORAGE_KEY = "pixelmart-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw) as CartItem[]);
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = useCallback((product: ProductDTO) => {
    setItems((prev) => {
      if (prev.some((i) => i.productId === product.id)) return prev;
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          title: product.title,
          thumbnailUrl: product.thumbnailUrl,
          sellerName: product.seller?.storeName || product.seller?.name || "PixelMart creator",
          fileType: product.fileType,
          unitPrice: product.effectivePrice,
          regularPrice: product.regularPrice,
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => setItems((prev) => prev.filter((i) => i.productId !== productId)), []);
  const clearCart = useCallback(() => setItems([]), []);
  const isInCart = useCallback((productId: string) => items.some((i) => i.productId === productId), [items]);
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.unitPrice, 0), [items]);
  const regularSubtotal = useMemo(() => items.reduce((sum, i) => sum + i.regularPrice, 0), [items]);

  return (
    <CartContext.Provider value={{ items, subtotal, regularSubtotal, isInCart, addToCart, removeFromCart, clearCart, drawerOpen, setDrawerOpen }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
