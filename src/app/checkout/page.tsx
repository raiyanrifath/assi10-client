import { PublicShell } from "@/components/layout";
import { RoleGuard } from "@/components/dashboard-shell";
import { CheckoutPage } from "@/features/checkout";

export const metadata = { title: "Checkout" };

export default function Page() {
  return (
    <PublicShell>
      <RoleGuard roles={["buyer", "seller", "admin"]}>
        <CheckoutPage />
      </RoleGuard>
    </PublicShell>
  );
}
