import type { ReactNode } from "react";
import { DollarSign, LayoutDashboard, MessageSquare, Package, PlusCircle, ShoppingBag, User } from "lucide-react";
import { DashboardShell, RoleGuard } from "@/components/dashboard-shell";

export default function SellerLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard roles={["seller"]}>
      <DashboardShell
        title="Seller Studio"
        roleLabel="Seller"
        nav={[
          { href: "/dashboard/seller", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
          { href: "/dashboard/seller/products/add", label: "Add Product", icon: <PlusCircle className="h-4 w-4" /> },
          { href: "/dashboard/seller/products", label: "My Products", icon: <Package className="h-4 w-4" /> },
          { href: "/dashboard/seller/sales", label: "Sales", icon: <ShoppingBag className="h-4 w-4" /> },
          { href: "/dashboard/seller/earnings", label: "Earnings", icon: <DollarSign className="h-4 w-4" /> },
          { href: "/dashboard/seller/reviews", label: "Reviews", icon: <MessageSquare className="h-4 w-4" /> },
          { href: "/dashboard/seller/profile", label: "Seller Profile", icon: <User className="h-4 w-4" /> },
        ]}
      >
        {children}
      </DashboardShell>
    </RoleGuard>
  );
}
