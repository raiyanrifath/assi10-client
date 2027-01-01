import { PageLoader } from "@/components/ui";

export default function Loading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageLoader label="Loading PixelMart…" />
    </main>
  );
}
