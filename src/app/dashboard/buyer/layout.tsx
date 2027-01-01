import type { ReactNode } from "react";
import { Heart, LayoutDashboard, MessageSquare, ShoppingBag, User } from "lucide-react";
import { DashboardShell, RoleGuard } from "@/components/dashboard-shell";

export default function BuyerLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard roles={["buyer", "seller", "admin"]}>
      <DashboardShell
        title="Buyer Dashboard"
        roleLabel="Buyer"
        nav={[
          { href: "/dashboard/buyer", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
          { href: "/dashboard/buyer/purchases", label: "My Purchases", icon: <ShoppingBag className="h-4 w-4" /> },
          { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: <MessageSquare className="h-4 w-4" /> },
          { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: <Heart className="h-4 w-4" /> },
          { href: "/dashboard/buyer/profile", label: "Profile", icon: <User className="h-4 w-4" /> },
        ]}
      >
        {children}
      </DashboardShell>
    </RoleGuard>
  );
}
