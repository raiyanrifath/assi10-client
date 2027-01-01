import Link from "next/link";
import { SearchX } from "lucide-react";
import { PublicShell } from "@/components/layout";

export default function NotFound() {
  return (
    <PublicShell>
      <main className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
        <SearchX className="h-12 w-12 text-indigo-600" />
        <p className="mt-4 text-sm font-bold uppercase tracking-widest text-indigo-600">404</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Page not found</h1>
        <p className="mt-2 text-slate-600">The page you are looking for does not exist or may have been moved.</p>
        <div className="mt-6 flex gap-3">
          <Link href="/" className="btn-primary">
            Go Home
          </Link>
          <Link href="/explore" className="btn-ghost">
            Explore Products
          </Link>
        </div>
      </main>
    </PublicShell>
  );
}
