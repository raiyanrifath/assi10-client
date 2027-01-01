import { Suspense } from "react";
import { PublicShell } from "@/components/layout";
import { ExplorePage } from "@/features/explore";
import { PageLoader } from "@/components/ui";

export const metadata = { title: "Explore Products" };

export default function Page() {
  return (
    <PublicShell>
      <Suspense fallback={<PageLoader label="Loading products…" />}>
        <ExplorePage />
      </Suspense>
    </PublicShell>
  );
}
