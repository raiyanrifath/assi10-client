import { PublicShell } from "@/components/layout";
import { RoleGuard } from "@/components/dashboard-shell";
import { ProfileRedirect } from "@/features/profile-redirect";

export const metadata = { title: "Profile" };

export default function Page() {
  return (
    <PublicShell>
      <RoleGuard roles={["buyer", "seller", "admin"]}>
        <ProfileRedirect />
      </RoleGuard>
    </PublicShell>
  );
}
