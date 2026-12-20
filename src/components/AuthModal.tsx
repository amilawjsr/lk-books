"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Shield, Store, X } from "lucide-react";
import { useApp } from "./AppProvider";
import type { AuthProvider } from "@/lib/types";

function ProviderIcon({ provider }: { provider: AuthProvider }) {
  if (provider === "google") {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.24-.92 2.29-1.97 3v2.49h3.18c1.86-1.71 2.94-4.24 2.94-7.24 0-.4-.04-.79-.24-1.17zM12.17 22c2.66 0 4.89-.88 6.52-2.39l-3.18-2.49c-.88.59-2.01.94-3.34.94-2.57 0-4.74-1.73-5.52-4.06H3.36v2.56C4.98 19.79 8.31 22 12.17 22zM6.65 14c-.2-.59-.31-1.22-.31-1.88s.11-1.29.31-1.88V7.68H3.36A9.86 9.86 0 0 0 2.3 12.12c0 1.6.38 3.11 1.06 4.44L6.65 14zM12.17 6.18c1.45 0 2.75.5 3.77 1.48l2.83-2.83C17.05 3.22 14.82 2.24 12.17 2.24 8.31 2.24 4.98 4.45 3.36 7.68l3.29 2.56c.78-2.33 2.95-4.06 5.52-4.06z" />
      </svg>
    );
  }
  if (provider === "apple") {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path d="M2 3h9.5v9.5H2V3zm10.5 0H22v9.5h-9.5V3zM2 13.5h9.5V23H2v-9.5zm10.5 0H22V23h-9.5v-9.5z" />
    </svg>
  );
}

export function AuthModal() {
  const {
    authModalOpen,
    closeAuthModal,
    authSellIntent,
    demoAccounts,
    providers,
    refreshSession,
    showToast,
  } = useApp();

  const [selectedProvider, setSelectedProvider] = useState<AuthProvider | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [enableSeller, setEnableSeller] = useState(authSellIntent);
  const [busy, setBusy] = useState(false);

  async function handleOAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProvider || !name.trim() || !email.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "oauth_signin",
          provider: selectedProvider,
          name,
          email,
          enableSeller,
        }),
      });
      if (res.ok) {
        await refreshSession();
        showToast(`Signed in via ${selectedProvider.toUpperCase()}`);
        setSelectedProvider(null);
        setName("");
        setEmail("");
        closeAuthModal();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleQuickSwitch(userId: string, label: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "demo_switch", userId }),
      });
      if (res.ok) {
        await refreshSession();
        showToast(`Signed in as ${label}`);
        closeAuthModal();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm"
          onClick={closeAuthModal}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border p-6 shadow-2xl max-h-[92dvh] overflow-y-auto"
            style={{
              backgroundColor: "var(--surface-solid)",
              borderColor: "var(--border-strong)",
            }}
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p
                  className="font-mono-num text-[10px] tracking-[0.22em] uppercase"
                  style={{ color: "var(--ink-dim)" }}
                >
                  INSTANT IDENTITY
                </p>
                <h2 className="font-serif-editorial text-3xl mt-1">
                  Enter LK Books
                </h2>
              </div>
              <button
                onClick={closeAuthModal}
                aria-label="Close sign in"
                className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer"
                style={{ borderColor: "var(--border)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!selectedProvider ? (
              <div className="space-y-3">
                <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                  Sign in with Google, Apple, or Microsoft Outlook to buy books with PayPal or open your Sri Lanka Seller Profile in seconds.
                </p>

                <label
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border cursor-pointer"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--bg-subtle)",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <Store className="w-4 h-4" />
                    <div>
                      <p className="text-xs font-semibold">Activate Seller Profile</p>
                      <p className="text-[11px]" style={{ color: "var(--ink-dim)" }}>
                        List unlimited books across Sri Lanka (10% margin on sale)
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableSeller}
                    onChange={(e) => setEnableSeller(e.target.checked)}
                    className="w-4 h-4 accent-black cursor-pointer"
                  />
                </label>

                <div className="space-y-2 pt-1">
                  {(["google", "apple", "outlook"] as AuthProvider[]).map((prov) => {
                    const isLive = Boolean(providers?.[prov]?.configured);
                    return (
                      <button
                        key={prov}
                        onClick={() => {
                          if (isLive) {
                            const sellerFlag = enableSeller ? "1" : "0";
                            const nextPath = enableSeller ? "/sell/" : "/";
                            window.location.href = `/api/auth/oauth/${prov}?seller=${sellerFlag}&next=${encodeURIComponent(nextPath)}`;
                            return;
                          }
                          setSelectedProvider(prov);
                        }}
                        className="w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-all hover:opacity-90 active:scale-[0.99] cursor-pointer"
                        style={{
                          backgroundColor: prov === "apple" ? "var(--invert-bg)" : "var(--bg-elevated)",
                          color: prov === "apple" ? "var(--invert-ink)" : "var(--ink)",
                          borderColor: "var(--border-strong)",
                        }}
                      >
                        <span className="flex items-center gap-3">
                          <ProviderIcon provider={prov} />
                          <span>
                            Continue with{" "}
                            {prov === "google"
                              ? "Google"
                              : prov === "apple"
                                ? "Apple"
                                : "Microsoft Outlook"}
                          </span>
                        </span>
                        <span className="flex items-center gap-2">
                          <span
                            className="font-mono-num text-[9px] uppercase px-1.5 py-0.5 rounded border"
                            style={{
                              borderColor: prov === "apple" ? "rgba(255,255,255,0.3)" : "var(--border)",
                              opacity: 0.8,
                            }}
                          >
                            {isLive ? "Live SSO" : "Sandbox"}
                          </span>
                          <ArrowRight className="w-4 h-4 opacity-60" />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Instant Test Profiles for Sandbox Walkthrough */}
                <div className="pt-4 mt-4 border-t" style={{ borderColor: "var(--border)" }}>
                  <p
                    className="font-mono-num text-[10px] tracking-[0.2em] uppercase mb-2.5 flex items-center gap-1.5"
                    style={{ color: "var(--ink-dim)" }}
                  >
                    <Shield className="w-3 h-3" /> Quick Demo Accounts (1-Click)
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {demoAccounts.slice(0, 4).map((acc) => (
                      <button
                        key={acc.id}
                        disabled={busy}
                        onClick={() => handleQuickSwitch(acc.id, acc.name)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer"
                        style={{
                          borderColor: "var(--border)",
                          backgroundColor: "var(--bg)",
                        }}
                      >
                        <div className="min-w-0">
                          <span className="font-semibold">{acc.name}</span>
                          <span
                            className="ml-2 text-[10px] font-mono-num uppercase px-1.5 py-0.5 rounded border"
                            style={{ borderColor: "var(--border)" }}
                          >
                            {acc.role}
                          </span>
                        </div>
                        <span
                          className="font-mono-num text-[10px] uppercase"
                          style={{ color: "var(--ink-dim)" }}
                        >
                          {acc.authProvider}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleOAuthSubmit} className="space-y-4">
                <div
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--bg-subtle)",
                  }}
                >
                  <ProviderIcon provider={selectedProvider} />
                  <span>
                    Authenticating with{" "}
                    <strong className="capitalize">{selectedProvider}</strong>
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Full Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Kasun Wickramasinghe"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent outline-none"
                    style={{ borderColor: "var(--border-strong)" }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium">
                    {selectedProvider === "outlook"
                      ? "Outlook / Microsoft Email"
                      : selectedProvider === "apple"
                        ? "Apple ID Email"
                        : "Google Email"}
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      selectedProvider === "outlook"
                        ? "kasun@outlook.com"
                        : selectedProvider === "apple"
                          ? "kasun@icloud.com"
                          : "kasun@gmail.com"
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent outline-none"
                    style={{ borderColor: "var(--border-strong)" }}
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedProvider(null)}
                    className="px-4 py-2.5 rounded-xl border text-xs font-medium cursor-pointer"
                    style={{ borderColor: "var(--border)" }}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: "var(--invert-bg)",
                      color: "var(--invert-ink)",
                    }}
                  >
                    <Check className="w-4 h-4" />
                    {busy ? "Signing in..." : "Complete Sign-In"}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
