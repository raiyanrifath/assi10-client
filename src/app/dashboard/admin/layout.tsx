import type { ReactNode } from "react";
import { CreditCard, LayoutDashboard, MessageSquare, Package, ShoppingBag, Store, TicketPercent, Users } from "lucide-react";
import { DashboardShell, RoleGuard } from "@/components/dashboard-shell";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard roles={["admin"]}>
      <DashboardShell
        title="Admin Console"
        roleLabel="Admin"
        nav={[
          { href: "/dashboard/admin", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
          { href: "/dashboard/admin/users", label: "Users", icon: <Users className="h-4 w-4" /> },
          { href: "/dashboard/admin/sellers", label: "Seller Applications", icon: <Store className="h-4 w-4" /> },
          { href: "/dashboard/admin/products", label: "Products", icon: <Package className="h-4 w-4" /> },
          { href: "/dashboard/admin/orders", label: "Orders", icon: <ShoppingBag className="h-4 w-4" /> },
          { href: "/dashboard/admin/payments", label: "Payments", icon: <CreditCard className="h-4 w-4" /> },
          { href: "/dashboard/admin/reviews", label: "Reviews", icon: <MessageSquare className="h-4 w-4" /> },
          { href: "/dashboard/admin/coupons", label: "Coupons", icon: <TicketPercent className="h-4 w-4" /> },
        ]}
      >
        {children}
      </DashboardShell>
    </RoleGuard>
  );
}
