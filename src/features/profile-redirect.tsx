"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/contexts/auth";
import { PageLoader } from "@/components/ui";
import { ProfileForm } from "./buyer";

export function ProfileRedirect() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || !user) return;
    if (user.role === "seller") router.replace("/dashboard/seller/profile");
    else if (user.role === "admin") router.replace("/dashboard/admin");
  }, [isLoading, user, router]);

  if (isLoading || !user) return <PageLoader label="Loading profile…" />;
  if (user.role !== "buyer") return <PageLoader label="Opening your dashboard profile…" />;
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="section-title mb-6">My Profile</h1>
      <ProfileForm role="buyer" />
    </section>
  );
}
