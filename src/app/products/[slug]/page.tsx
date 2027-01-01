import { PublicShell } from "@/components/layout";
import { ProductDetailsPage } from "@/features/product";

export const metadata = { title: "Product Details" };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PublicShell>
      <ProductDetailsPage slug={slug} />
    </PublicShell>
  );
}
