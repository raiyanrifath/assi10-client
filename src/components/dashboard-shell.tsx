"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Home, LogOut, Menu, X } from "lucide-react";
import type { UserRole } from "@/lib/types";
import { useAuth } from "@/contexts/auth";
import { useToast } from "@/contexts/toast";
import { Logo } from "./layout";
import { Avatar, PageLoader } from "./ui";

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: ReactNode;
}

export function RoleGuard({ roles, children }: { roles: UserRole[]; children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (!roles.includes(user.role)) router.replace("/unauthorized");
  }, [isLoading, user, roles, router, pathname]);

  if (isLoading) return <PageLoader label="Checking your session…" />;
  if (!user || !roles.includes(user.role)) return <PageLoader label="Redirecting…" />;
  return <>{children}</>;
}

export function DashboardShell({
  title,
  roleLabel,
  nav,
  children,
}: {
  title: string;
  roleLabel: string;
  nav: DashboardNavItem[];
  children: ReactNode;
}) {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);

  async function onLogout() {
    await signOut();
    toast.success("Logged out successfully.");
    router.push("/");
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-4">
        <Logo />
        <button type="button" aria-label="Close menu" className="btn-ghost px-2 lg:hidden" onClick={() => setOpen(false)}>
          <X className="h-5 w-5" />
        </button>
      </div>
      {user ? (
        <div className="mx-4 mb-4 flex items-center gap-3 rounded-2xl bg-indigo-50 px-4 py-3">
          <Avatar name={user.name} image={user.image} />
          <div className="min-w-0">
            <p className="truncate font-bold text-slate-900">{user.name}</p>
            <p className="truncate text-xs text-slate-600">{user.email}</p>
            <span className="mt-1 inline-block rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">{roleLabel}</span>
          </div>
        </div>
      ) : null}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label={`${roleLabel} dashboard`}>
        {nav.map((item) => {
          const active = item.href === pathname || (item.href.split("/").length > 3 && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                active ? "bg-indigo-600 text-white shadow" : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-slate-200 p-3">
        <Link href="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100">
          <Home className="h-4 w-4" /> Back to Store
        </Link>
        <button type="button" onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50">
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f7fb]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-slate-200 bg-white lg:block">{sidebar}</aside>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-slate-950/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[min(85vw,300px)] bg-white shadow-xl">{sidebar}</aside>
        </div>
      ) : null}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <button type="button" aria-label="Open dashboard menu" className="btn-ghost px-2.5 lg:hidden" onClick={() => setOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="truncate text-lg font-extrabold text-slate-900 sm:text-xl">{title}</h1>
          {user ? (
            <span className="ml-auto hidden items-center gap-2 sm:flex">
              <Avatar name={user.name} image={user.image} size="h-8 w-8" />
              <span className="max-w-36 truncate text-sm font-semibold text-slate-700">{user.name}</span>
            </span>
          ) : null}
        </header>
        <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
