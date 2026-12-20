"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  Moon,
  Plus,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import { useApp } from "./AppProvider";
import { AuthModal } from "./AuthModal";

export function Navbar() {
  const pathname = usePathname();
  const { user, theme, toggleTheme, openAuthModal } = useApp();

  const navLinks = [
    { href: "/", label: "Catalog" },
    { href: "/sell", label: "Sell Books" },
    { href: "/profile", label: "Profile & Orders" },
    { href: "/admin", label: "Admin" },
  ];

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl transition-colors"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div
              className="w-8 h-8 rounded-md flex items-center justify-center border transition-transform group-hover:scale-105"
              style={{
                backgroundColor: "var(--invert-bg)",
                color: "var(--invert-ink)",
                borderColor: "var(--border-strong)",
              }}
            >
              <BookOpen className="w-4 h-4 stroke-[2]" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display font-bold tracking-[0.14em] text-sm uppercase">
                LK BOOKS
              </span>
              <span
                className="font-mono-num text-[9px] tracking-[0.2em] uppercase mt-0.5"
                style={{ color: "var(--ink-dim)" }}
              >
                SRI LANKA
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all"
                  style={{
                    backgroundColor: active ? "var(--invert-bg)" : "transparent",
                    color: active ? "var(--invert-ink)" : "var(--ink-muted)",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label="Toggle monochrome theme"
              className="w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-elevated)",
              }}
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>

            <Link
              href="/sell"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold tracking-wide border transition-transform active:scale-95"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--bg-elevated)",
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              List a Book
            </Link>

            {user ? (
              <Link
                href="/profile"
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border transition-all"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-mono-num font-semibold"
                    style={{
                      backgroundColor: "var(--invert-bg)",
                      color: "var(--invert-ink)",
                    }}
                  >
                    {user.avatarInitials}
                  </span>
                )}
                <div className="hidden sm:flex flex-col text-left leading-tight">
                  <span className="text-xs font-semibold max-w-[110px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                  <span
                    className="text-[9px] font-mono-num uppercase tracking-wider"
                    style={{ color: "var(--ink-dim)" }}
                  >
                    {user.role}
                  </span>
                </div>
              </Link>
            ) : (
              <button
                onClick={() => openAuthModal(false)}
                className="px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-transform active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: "var(--invert-bg)",
                  color: "var(--invert-ink)",
                }}
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Native Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-xl pb-safe"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <div className="grid grid-cols-5 items-center h-15 px-2">
          <Link
            href="/"
            className="flex flex-col items-center justify-center gap-0.5 py-1"
            style={{ color: pathname === "/" ? "var(--ink)" : "var(--ink-dim)" }}
          >
            <Compass className="w-5 h-5" />
            <span className="text-[10px] font-medium">Explore</span>
          </Link>

          <Link
            href="/?condition=New+Arrival"
            className="flex flex-col items-center justify-center gap-0.5 py-1"
            style={{ color: "var(--ink-dim)" }}
          >
            <Sparkles className="w-5 h-5" />
            <span className="text-[10px] font-medium">New</span>
          </Link>

          <Link
            href="/sell"
            className="flex flex-col items-center justify-center -mt-4"
            aria-label="Sell a book"
          >
            <span
              className="w-12 h-12 rounded-full flex items-center justify-center shadow-xl border-2"
              style={{
                backgroundColor: "var(--invert-bg)",
                color: "var(--invert-ink)",
                borderColor: "var(--bg)",
              }}
            >
              <Plus className="w-5 h-5 stroke-[2.4]" />
            </span>
          </Link>

          <Link
            href="/profile"
            className="flex flex-col items-center justify-center gap-0.5 py-1"
            style={{
              color: pathname === "/profile" ? "var(--ink)" : "var(--ink-dim)",
            }}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] font-medium">Profile</span>
          </Link>

          <Link
            href="/admin"
            className="flex flex-col items-center justify-center gap-0.5 py-1"
            style={{
              color: pathname === "/admin" ? "var(--ink)" : "var(--ink-dim)",
            }}
          >
            <ShieldCheck className="w-5 h-5" />
            <span className="text-[10px] font-medium">Admin</span>
          </Link>
        </div>
      </nav>

      <AuthModal />
    </>
  );
}
