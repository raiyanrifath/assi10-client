import { PublicShell } from "@/components/layout";
import { AIFinderPage } from "@/features/ai-finder";
export const metadata = { title: "AI Product Finder" };
export default function Page() {
  return (
    <PublicShell>
      <AIFinderPage />
    </PublicShell>
  );
}
