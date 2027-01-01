import { PublicShell } from "@/components/layout";
import { RoleGuard } from "@/components/dashboard-shell";
import { PaymentCancelledPage } from "@/features/checkout";

export const metadata = { title: "Payment Cancelled" };

export default function Page() {
  return (
    <PublicShell>
      <RoleGuard roles={["buyer", "seller", "admin"]}>
        <PaymentCancelledPage />
      </RoleGuard>
    </PublicShell>
  );
}
