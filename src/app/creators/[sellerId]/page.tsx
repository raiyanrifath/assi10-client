import { PublicShell } from "@/components/layout";
import { CreatorPage } from "@/features/product";

export const metadata = { title: "Creator Store" };

export default async function Page({ params }: { params: Promise<{ sellerId: string }> }) {
  const { sellerId } = await params;
  return (
    <PublicShell>
      <CreatorPage sellerId={sellerId} />
    </PublicShell>
  );
}
