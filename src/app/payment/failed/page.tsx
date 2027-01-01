import { PublicShell } from "@/components/layout";
import { RoleGuard } from "@/components/dashboard-shell";
import { PaymentFailedPage } from "@/features/checkout";

export const metadata = { title: "Payment Failed" };

export default function Page() {
  return (
    <PublicShell>
      <RoleGuard roles={["buyer", "seller", "admin"]}>
        <PaymentFailedPage />
      </RoleGuard>
    </PublicShell>
  );
}
