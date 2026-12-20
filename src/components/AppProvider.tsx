"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { AuthProvider, UserProfile } from "@/lib/types";

interface DemoAccountSummary {
  id: string;
  name: string;
  email: string;
  role: string;
  isSeller: boolean;
  authProvider: AuthProvider;
  storeName?: string;
}

interface ProviderStatus {
  configured: boolean;
  label: string;
}

interface AppContextValue {
  user: UserProfile | null;
  loadingUser: boolean;
  demoAccounts: DemoAccountSummary[];
  providers: Record<AuthProvider, ProviderStatus> | null;
  theme: "light" | "dark";
  toggleTheme: () => void;
  authModalOpen: boolean;
  openAuthModal: (defaultSellIntent?: boolean) => void;
  closeAuthModal: () => void;
  authSellIntent: boolean;
  refreshSession: () => Promise<void>;
  signOut: () => Promise<void>;
  toggleWishlist: (bookId: string) => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [demoAccounts, setDemoAccounts] = useState<DemoAccountSummary[]>([]);
  const [providers, setProviders] = useState<Record<AuthProvider, ProviderStatus> | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authSellIntent, setAuthSellIntent] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
        setDemoAccounts(data.demoAccounts || []);
        setProviders(data.providers || null);
      }
    } finally {
      setLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
    const savedTheme =
      typeof window !== "undefined" ? window.localStorage.getItem("lk-books-theme") : null;
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
  }, [refreshSession]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      window.localStorage.setItem("lk-books-theme", next);
      return next;
    });
  }, []);

  const openAuthModal = useCallback((defaultSellIntent = false) => {
    setAuthSellIntent(defaultSellIntent);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const signOut = useCallback(async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    setUser(null);
    showToast("Signed out of LK Books");
  }, [showToast]);

  const toggleWishlist = useCallback(
    async (bookId: string) => {
      if (!user) {
        openAuthModal(false);
        return;
      }
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_wishlist", bookId }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        const saved = data.user?.buyerProfile?.wishlistIds?.includes(bookId);
        showToast(saved ? "Saved to your reading list" : "Removed from saved books");
      }
    },
    [user, openAuthModal, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        loadingUser,
        demoAccounts,
        providers,
        theme,
        toggleTheme,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        authSellIntent,
        refreshSession,
        signOut,
        toggleWishlist,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[120] px-4 py-2.5 rounded-full text-xs font-medium tracking-wide shadow-2xl border transition-all"
          style={{
            backgroundColor: "var(--invert-bg)",
            color: "var(--invert-ink)",
            borderColor: "var(--border-strong)",
          }}
        >
          {toast}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
