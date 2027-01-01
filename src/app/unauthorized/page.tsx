import { PublicShell } from "@/components/layout";
import { UnauthorizedPage } from "@/features/static";
export const metadata = { title: "Unauthorized" };
export default function Page() {
  return (
    <PublicShell>
      <UnauthorizedPage />
    </PublicShell>
  );
}
