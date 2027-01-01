import { PublicShell } from "@/components/layout";
import { AboutPage } from "@/features/static";
export const metadata = { title: "About" };
export default function Page() {
  return (
    <PublicShell>
      <AboutPage />
    </PublicShell>
  );
}
