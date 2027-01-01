"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { apiFetch, DEMO_MODE } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { demoUser } from "@/lib/demo";
import type { UserProfile, UserRole } from "@/lib/types";

export interface ServerCapabilities {
  databaseConfigured: boolean;
  googleAuthEnabled: boolean;
  stripeConfigured: boolean;
  paymentMode?: "stripe" | "sandbox";
  aiConfigured: boolean;
}

interface AuthValue {
  user: UserProfile | null;
  isLoading: boolean;
  capabilities: ServerCapabilities;
  refreshUser: () => Promise<UserProfile | null>;
  signInEmail: (email: string, password: string) => Promise<{ error?: string; user?: UserProfile | null }>;
  signUpEmail: (data: { name: string; email: string; password: string; image?: string }) => Promise<{ error?: string; user?: UserProfile | null }>;
  signInGoogle: (callbackURL?: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  isWishlisted: (productId: string) => boolean;
  setDemoRole: (role: UserRole | null) => void;
}

const AuthContext = createContext<AuthValue | null>(null);

const DEFAULT_CAPABILITIES: ServerCapabilities = {
  databaseConfigured: true,
  googleAuthEnabled: false,
  stripeConfigured: false,
  paymentMode: "sandbox",
  aiConfigured: false,
};

export function dashboardPath(role?: UserRole | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/buyer";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [capabilities, setCapabilities] = useState<ServerCapabilities>(DEFAULT_CAPABILITIES);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    if (DEMO_MODE) {
      const role = window.localStorage.getItem("pixelmart-demo-role") as UserRole | null;
      const demo = role ? demoUser(role) : null;
      setUser(demo);
      setIsLoading(false);
      return demo;
    }
    try {
      const data = await apiFetch<{ user: UserProfile | null; capabilities: ServerCapabilities }>("/api/me");
      setUser(data.user);
      if (data.capabilities) setCapabilities(data.capabilities);
      return data.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const signInEmail = useCallback(
    async (email: string, password: string) => {
      if (DEMO_MODE) {
        window.localStorage.setItem("pixelmart-demo-role", "buyer");
        const demo = await refreshUser();
        return { user: demo };
      }
      try {
        const res = await authClient.signIn.email({ email, password });
        if (res.error) return { error: res.error.message || "Invalid email or password." };
        const loaded = await refreshUser();
        if (!loaded) return { error: "Account could not be verified. Check if your account is active or blocked." };
        return { user: loaded };
      } catch (err) {
        return { error: err instanceof Error ? err.message : "Unable to sign in." };
      }
    },
    [refreshUser],
  );

  const signUpEmail = useCallback(
    async (data: { name: string; email: string; password: string; image?: string }) => {
      if (DEMO_MODE) {
        window.localStorage.setItem("pixelmart-demo-role", "buyer");
        const demo = await refreshUser();
        return { user: demo };
      }
      try {
        const res = await authClient.signUp.email({ name: data.name, email: data.email, password: data.password, image: data.image || undefined });
        if (res.error) return { error: res.error.message || "Registration failed." };
        const loaded = await refreshUser();
        return { user: loaded };
      } catch (err) {
        return { error: err instanceof Error ? err.message : "Unable to create account." };
      }
    },
    [refreshUser],
  );

  const signInGoogle = useCallback(async (callbackURL = "/") => {
    if (DEMO_MODE) return { error: "Google sign-in is disabled in demo preview mode." };
    try {
      const res = await authClient.signIn.social({ provider: "google", callbackURL });
      if (res.error) return { error: res.error.message || "Google sign-in failed." };
      return {};
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Google sign-in unavailable." };
    }
  }, []);

  const signOut = useCallback(async () => {
    if (DEMO_MODE) {
      window.localStorage.removeItem("pixelmart-demo-role");
      setUser(null);
      return;
    }
    try {
      await authClient.signOut();
    } finally {
      setUser(null);
    }
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (DEMO_MODE) {
        let saved = false;
        setUser((prev) => {
          if (!prev) return prev;
          const list = prev.wishlist || [];
          saved = !list.includes(productId);
          return { ...prev, wishlist: saved ? [...list, productId] : list.filter((id) => id !== productId) };
        });
        return saved;
      }
      const res = await apiFetch<{ saved: boolean; wishlist: string[] }>(`/api/buyer/wishlist/${productId}`, { method: "POST" });
      setUser((prev) => (prev ? { ...prev, wishlist: res.wishlist } : prev));
      return res.saved;
    },
    [],
  );

  const isWishlisted = useCallback((productId: string) => Boolean(user?.wishlist?.includes(productId)), [user]);

  const setDemoRole = useCallback(
    (role: UserRole | null) => {
      if (!DEMO_MODE) return;
      if (role) window.localStorage.setItem("pixelmart-demo-role", role);
      else window.localStorage.removeItem("pixelmart-demo-role");
      void refreshUser();
    },
    [refreshUser],
  );

  return (
    <AuthContext.Provider
      value={{ user, isLoading, capabilities, refreshUser, signInEmail, signUpEmail, signInGoogle, signOut, toggleWishlist, isWishlisted, setDemoRole }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
