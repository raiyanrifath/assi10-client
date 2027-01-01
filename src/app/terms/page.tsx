import { PublicShell } from "@/components/layout";
import { TermsPage } from "@/features/static";
export const metadata = { title: "Terms & Conditions" };
export default function Page() {
  return (
    <PublicShell>
      <TermsPage />
    </PublicShell>
  );
}
