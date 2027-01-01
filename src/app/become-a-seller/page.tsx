import { PublicShell } from "@/components/layout";
import { BecomeSellerPage } from "@/features/become-seller";
export const metadata = { title: "Become a Seller" };
export default function Page() {
  return (
    <PublicShell>
      <BecomeSellerPage />
    </PublicShell>
  );
}
