import { PublicShell } from "@/components/layout";
import { ContactPage } from "@/features/static";
export const metadata = { title: "Contact" };
export default function Page() {
  return (
    <PublicShell>
      <ContactPage />
    </PublicShell>
  );
}
