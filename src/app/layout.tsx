import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/contexts/auth";
import { CartProvider } from "@/contexts/cart";
import { ToastProvider } from "@/contexts/toast";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "PixelMart — Digital Product Marketplace", template: "%s | PixelMart" },
  description: "Discover and purchase UI kits, design systems, website templates, 3D icon packs and code starters from independent creators.",
  openGraph: {
    title: "PixelMart — Digital Product Marketplace",
    description: "Buy digital products from independent creators. Secure checkout, instant downloads.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <AuthProvider>
            <CartProvider>{children}</CartProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
