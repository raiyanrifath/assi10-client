"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2, Upload } from "lucide-react";
import { uploadImageFile } from "@/lib/api";
import { dashboardPath, useAuth } from "@/contexts/auth";
import { useToast } from "@/contexts/toast";
import { Logo } from "@/components/layout";
import { Field, PageLoader } from "@/components/ui";

function safeNext(value: string | null): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto flex max-w-md flex-col px-4 py-12 sm:px-6">
      <div className="flex justify-center">
        <Logo />
      </div>
      <div className="card mt-6 p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        {children}
      </div>
    </section>
  );
}

function PasswordInput({ value, onChange, autoComplete }: { value: string; onChange: (v: string) => void; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        required
        className="input pr-11"
        placeholder="Your password"
      />
      <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800">
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </span>
  );
}

export function validatePassword(password: string): string | null {
  if (password.length < 6) return "Password must be at least 6 characters.";
  if (!/[A-Z]/.test(password)) return "Password must include at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must include at least one lowercase letter.";
  return null;
}

function LoginForm() {
  const { signInEmail, signInGoogle, capabilities } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Enter your password.");
      return;
    }
    setBusy(true);
    setError(null);
    const result = await signInEmail(email.trim(), password);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      toast.error(result.error);
      return;
    }
    toast.success("Welcome back to PixelMart.");
    router.push(safeNext(searchParams.get("next")) || dashboardPath(result.user?.role));
  }

  async function onGoogle() {
    const result = await signInGoogle(safeNext(searchParams.get("next")) || "/");
    if (result.error) toast.error(result.error);
  }

  return (
    <AuthShell title="Login to PixelMart" subtitle="Access your purchases, downloads and dashboard.">
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Field label="Email">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className="input" placeholder="you@example.com" />
        </Field>
        <Field label="Password" error={error || undefined}>
          <PasswordInput value={password} onChange={setPassword} autoComplete="current-password" />
        </Field>
        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Login
        </button>
        {capabilities.googleAuthEnabled ? (
          <button type="button" onClick={onGoogle} className="btn-ghost w-full py-3">
            Continue with Google
          </button>
        ) : null}
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        New to PixelMart?{" "}
        <Link href="/register" className="font-bold text-indigo-700 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export function LoginPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading login…" />}>
      <LoginForm />
    </Suspense>
  );
}

function RegisterForm() {
  const { signUpEmail, signInGoogle, capabilities } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function onPhoto(file: File | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Profile photo must be an image file.");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setImage(url);
      toast.success("Profile photo uploaded.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Photo upload failed. Paste a direct image link instead.");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = "Name must be at least 2 characters.";
    if (!email.includes("@")) nextErrors.email = "Enter a valid email address.";
    if (image && !/^https?:\/\//.test(image) && !image.startsWith("/")) nextErrors.image = "Profile photo must be a valid image URL.";
    const passwordError = validatePassword(password);
    if (passwordError) nextErrors.password = passwordError;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    const result = await signUpEmail({ name: name.trim(), email: email.trim(), password, image: image.trim() || undefined });
    setBusy(false);
    if (result.error) {
      setErrors({ form: result.error });
      toast.error(result.error);
      return;
    }
    toast.success("Account created successfully. Welcome to PixelMart!");
    router.push(safeNext(searchParams.get("next")) || dashboardPath(result.user?.role));
  }

  async function onGoogle() {
    const result = await signInGoogle(safeNext(searchParams.get("next")) || "/dashboard/buyer");
    if (result.error) toast.error(result.error);
  }

  return (
    <AuthShell title="Create your account" subtitle="New accounts start as Buyers. You can apply to become a Seller later.">
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Field label="Name" error={errors.name}>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required className="input" placeholder="Your full name" />
        </Field>
        <Field label="Email" error={errors.email}>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className="input" placeholder="you@example.com" />
        </Field>
        <Field label="Profile Photo (optional)" error={errors.image} hint="Paste a direct image link or upload a photo.">
          <span className="flex gap-2">
            <input value={image} onChange={(e) => setImage(e.target.value)} className="input" placeholder="https://example.com/photo.jpg" />
            <label className="btn-ghost shrink-0 cursor-pointer px-3">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              <span className="sr-only">Upload profile photo</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => void onPhoto(e.target.files?.[0] || null)} />
            </label>
          </span>
        </Field>
        <Field label="Password" error={errors.password} hint="At least 6 characters with one uppercase and one lowercase letter.">
          <PasswordInput value={password} onChange={setPassword} autoComplete="new-password" />
        </Field>
        {errors.form ? (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
            {errors.form}
          </p>
        ) : null}
        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Register
        </button>
        {capabilities.googleAuthEnabled ? (
          <button type="button" onClick={onGoogle} className="btn-ghost w-full py-3">
            Continue with Google
          </button>
        ) : null}
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-indigo-700 hover:underline">
          Login
        </Link>
      </p>
    </AuthShell>
  );
}

export function RegisterPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading registration…" />}>
      <RegisterForm />
    </Suspense>
  );
}
