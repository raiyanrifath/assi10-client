import { PublicShell } from "@/components/layout";
import { RoleGuard } from "@/components/dashboard-shell";
import { PaymentSuccessPage } from "@/features/checkout";

export const metadata = { title: "Payment Success" };

export default function Page() {
  return (
    <PublicShell>
      <RoleGuard roles={["buyer", "seller", "admin"]}>
        <PaymentSuccessPage />
      </RoleGuard>
    </PublicShell>
  );
}
