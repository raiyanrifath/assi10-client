import { PublicShell } from "@/components/layout";
import { RegisterPage } from "@/features/auth";
export const metadata = { title: "Register" };
export default function Page() {
  return (
    <PublicShell>
      <RegisterPage />
    </PublicShell>
  );
}
