import { PublicShell } from "@/components/layout";
import { PrivacyPage } from "@/features/static";
export const metadata = { title: "Privacy Policy" };
export default function Page() {
  return (
    <PublicShell>
      <PrivacyPage />
    </PublicShell>
  );
}
