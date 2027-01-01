import { PublicShell } from "@/components/layout";
import { LoginPage } from "@/features/auth";
export const metadata = { title: "Login" };
export default function Page() {
  return (
    <PublicShell>
      <LoginPage />
    </PublicShell>
  );
}
