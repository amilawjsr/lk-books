"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { BookCard } from "@/components/BookCard";
import { BookDetailModal } from "@/components/BookDetailModal";
import { useApp } from "@/components/AppProvider";
import {
  BOOK_CATEGORIES,
  formatLkr,
  SRI_LANKA_DISTRICTS,
} from "@/lib/sri-lanka";
import type { BookListing, PlatformSettings } from "@/lib/types";

export default function HomePage() {
  const { user, toggleWishlist } = useApp();

  const [books, setBooks] = useState<BookListing[]>([]);
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("All Sri Lanka");
  const [city, setCity] = useState("All Cities");
  const [category, setCategory] = useState("All Categories");
  const [conditionTab, setConditionTab] = useState<"All" | "New Arrival" | "Old Books">("All");
  const [sort, setSort] = useState("newest");
  const [selectedBook, setSelectedBook] = useState<BookListing | null>(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (district !== "All Sri Lanka") params.set("district", district);
      if (city !== "All Cities") params.set("city", city);
      if (category !== "All Categories") params.set("category", category);
      if (conditionTab !== "All") params.set("condition", conditionTab);
      params.set("sort", sort);

      const res = await fetch(`/api/books?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setBooks(data.books || []);
        setSettings(data.settings || null);
      }
    } finally {
      setLoading(false);
    }
  }, [query, district, city, category, conditionTab, sort]);

  useEffect(() => {
    const t = setTimeout(fetchBooks, 160);
    return () => clearTimeout(t);
  }, [fetchBooks]);

  const districtCities = useMemo(() => {
    const d = SRI_LANKA_DISTRICTS.find((x) => x.name === district);
    return d ? d.cities : [];
  }, [district]);

  const newArrivals = useMemo(
    () => books.filter((b) => b.condition === "New Arrival").slice(0, 6),
    [books]
  );

  const wishlistIds = user?.buyerProfile?.wishlistIds || [];

  return (
    <div className="min-h-dvh pb-24 md:pb-16">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Editorial Monochrome Hero */}
        <section
          className="pt-10 pb-10 md:pt-16 md:pb-14 border-b"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-mono-num uppercase tracking-[0.2em]"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              >
                <Sparkles className="w-3 h-3" />
                Sri Lanka&apos;s Islandwide Book Exchange
              </div>

              <h1 className="font-serif-editorial text-5xl sm:text-6xl lg:text-7xl leading-[0.98] tracking-tight">
                Monochrome clarity.
                <br />
                <span className="italic">Books in living color.</span>
              </h1>

              <p
                className="text-sm sm:text-base max-w-xl leading-relaxed"
                style={{ color: "var(--ink-muted)" }}
              >
                Buy and sell new arrivals, Sri Lankan literature, academic texts, and pre-loved editions across all 25 districts. Transparent courier calculation and PayPal-protected checkout.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/sell"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-semibold tracking-wider uppercase transition-transform active:scale-95"
                  style={{
                    backgroundColor: "var(--invert-bg)",
                    color: "var(--invert-ink)",
                  }}
                >
                  <Store className="w-3.5 h-3.5" />
                  Start Selling Books
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href="#catalog"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full border text-xs font-semibold tracking-wider uppercase"
                  style={{
                    borderColor: "var(--border-strong)",
                    backgroundColor: "var(--bg-elevated)",
                  }}
                >
                  Browse Catalog
                </a>
              </div>
            </div>

            {/* Minimal Telemetry Strip */}
            <div className="lg:col-span-4 grid grid-cols-3 gap-3">
              {[
                { label: "DISTRICTS", value: "25" },
                { label: "MARGIN", value: `${Math.round((settings?.commissionRate ?? 0.1) * 100)}%` },
                { label: "ACTIVE", value: String(books.length) },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border p-4"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--bg-elevated)",
                  }}
                >
                  <div className="font-mono-num text-2xl sm:text-3xl font-semibold">
                    {stat.value}
                  </div>
                  <div
                    className="font-mono-num text-[9px] tracking-[0.2em] mt-1"
                    style={{ color: "var(--ink-dim)" }}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Horizontal Snap-Scroll Shelf: New Arrivals in Full Color */}
          {newArrivals.length > 0 && (
            <div className="mt-10">
              <div className="flex items-center justify-between mb-4">
                <span
                  className="font-mono-num text-[10px] uppercase tracking-[0.22em]"
                  style={{ color: "var(--ink-dim)" }}
                >
                  NEW ARRIVALS ACROSS SRI LANKA
                </span>
                <button
                  onClick={() => setConditionTab("New Arrival")}
                  className="text-xs font-medium underline underline-offset-4 cursor-pointer"
                >
                  View all new
                </button>
              </div>
              <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 snap-x">
                {newArrivals.map((book) => (
                  <button
                    key={book.id}
                    onClick={() => setSelectedBook(book)}
                    className="group snap-start shrink-0 w-40 sm:w-44 text-left cursor-pointer"
                  >
                    <div
                      className="rounded-xl p-3.5 border mb-2.5 flex items-center justify-center"
                      style={{
                        backgroundColor: "var(--bg-subtle)",
                        borderColor: "var(--border)",
                      }}
                    >
                      <div className="book-cover-frame w-28 aspect-[5/7]">
                        <img
                          src={book.coverImage}
                          alt={book.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <p className="font-serif-editorial text-base leading-tight line-clamp-1 group-hover:underline">
                      {book.title}
                    </p>
                    <div className="flex items-center justify-between mt-0.5 text-[11px] font-mono-num">
                      <span>{formatLkr(book.priceLkr)}</span>
                      <span style={{ color: "var(--ink-dim)" }}>{book.district}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Search & Sri Lanka Location Filter Bar */}
        <section id="catalog" className="py-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search */}
            <div
              className="md:col-span-5 flex items-center gap-2.5 px-4 py-2.5 rounded-full border"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--bg-elevated)",
              }}
            >
              <Search className="w-4 h-4 shrink-0" style={{ color: "var(--ink-dim)" }} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, author, seller, or city..."
                className="w-full text-sm bg-transparent outline-none"
              />
            </div>

            {/* District Selector */}
            <div
              className="md:col-span-3 flex items-center gap-2 px-3.5 py-2.5 rounded-full border"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-elevated)",
              }}
            >
              <MapPin className="w-4 h-4 shrink-0" style={{ color: "var(--ink-dim)" }} />
              <select
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setCity("All Cities");
                }}
                aria-label="Filter by Sri Lanka district"
                className="w-full text-xs font-medium bg-transparent outline-none cursor-pointer"
              >
                <option value="All Sri Lanka" className="text-black">
                  All Sri Lanka (25 Districts)
                </option>
                {SRI_LANKA_DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name} className="text-black">
                    {d.name} District
                  </option>
                ))}
              </select>
            </div>

            {/* City Selector */}
            <div
              className="md:col-span-2 flex items-center px-3.5 py-2.5 rounded-full border"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-elevated)",
              }}
            >
              <select
                value={city}
                disabled={district === "All Sri Lanka"}
                onChange={(e) => setCity(e.target.value)}
                aria-label="Filter by city"
                className="w-full text-xs font-medium bg-transparent outline-none disabled:opacity-45 cursor-pointer"
              >
                <option value="All Cities" className="text-black">
                  All Cities
                </option>
                {districtCities.map((c) => (
                  <option key={c} value={c} className="text-black">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div
              className="md:col-span-2 flex items-center gap-2 px-3.5 py-2.5 rounded-full border"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-elevated)",
              }}
            >
              <SlidersHorizontal
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: "var(--ink-dim)" }}
              />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort books"
                className="w-full text-xs font-medium bg-transparent outline-none cursor-pointer"
              >
                <option value="newest" className="text-black">
                  Newest First
                </option>
                <option value="price_asc" className="text-black">
                  Price: Low → High
                </option>
                <option value="price_desc" className="text-black">
                  Price: High → Low
                </option>
                <option value="popular" className="text-black">
                  Most Viewed
                </option>
              </select>
            </div>
          </div>

          {/* Condition Tabs + Categories */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div
              className="inline-flex p-1 rounded-full border self-start"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-elevated)",
              }}
            >
              {(["All", "New Arrival", "Old Books"] as const).map((tab) => {
                const active = conditionTab === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => setConditionTab(tab)}
                    className="whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--invert-bg)" : "transparent",
                      color: active ? "var(--invert-ink)" : "var(--ink-muted)",
                    }}
                  >
                    {tab === "All"
                      ? "All Editions"
                      : tab === "New Arrival"
                        ? "New Arrivals"
                        : "Pre-Loved & Vintage"}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {["All Categories", ...BOOK_CATEGORIES].map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className="shrink-0 px-3 py-1.5 rounded-full border text-[11px] font-medium transition-all cursor-pointer"
                    style={{
                      backgroundColor: active
                        ? "var(--invert-bg)"
                        : "var(--bg-elevated)",
                      color: active ? "var(--invert-ink)" : "var(--ink-muted)",
                      borderColor: active
                        ? "var(--invert-bg)"
                        : "var(--border)",
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Catalog Grid */}
        <section className="pb-14">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl border p-4 h-80 animate-pulse"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--bg-elevated)",
                  }}
                />
              ))}
            </div>
          ) : books.length === 0 ? (
            <div
              className="rounded-3xl border p-12 text-center space-y-3"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-elevated)",
              }}
            >
              <p className="font-serif-editorial text-3xl">
                No books match this filter yet
              </p>
              <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                Try switching back to All Sri Lanka or be the first seller to list in {district}.
              </p>
              <button
                onClick={() => {
                  setQuery("");
                  setDistrict("All Sri Lanka");
                  setCity("All Cities");
                  setCategory("All Categories");
                  setConditionTab("All");
                }}
                className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: "var(--invert-bg)",
                  color: "var(--invert-ink)",
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5"
            >
              {books.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  isWishlisted={wishlistIds.includes(book.id)}
                  onToggleWishlist={toggleWishlist}
                  onSelect={setSelectedBook}
                />
              ))}
            </motion.div>
          )}
        </section>

        {/* Architectural Business Model Explainer */}
        <section
          className="border-t pt-12 pb-8 grid grid-cols-1 md:grid-cols-3 gap-6"
          style={{ borderColor: "var(--border)" }}
        >
          {[
            {
              num: "01",
              icon: Store,
              title: "Instant Seller Storefront",
              body: "Sign in with Google, Apple, or Microsoft Outlook, tag your Sri Lanka district & city, upload your book photo, and publish immediately.",
            },
            {
              num: "02",
              icon: Truck,
              title: "Islandwide Courier Calculated",
              body: "Automatic Sri Lanka courier pricing — LKR 350 same-district, LKR 400 Western Province, LKR 500–600 islandwide — with zero guesswork.",
            },
            {
              num: "03",
              icon: Sparkles,
              title: "PayPal Checkout & 10% Margin",
              body: "Buyers pay securely into LK Books PayPal. We retain a transparent 10% platform margin and settle 90% of the book price to the seller.",
            },
          ].map((item) => (
            <div
              key={item.num}
              className="rounded-2xl border p-6 space-y-3"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-elevated)",
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="font-mono-num text-xs"
                  style={{ color: "var(--ink-dim)" }}
                >
                  {item.num}
                </span>
                <item.icon className="w-4 h-4" />
              </div>
              <h3 className="font-serif-editorial text-2xl">{item.title}</h3>
              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--ink-muted)" }}
              >
                {item.body}
              </p>
            </div>
          ))}
        </section>
      </main>

      <BookDetailModal
        book={selectedBook}
        settings={settings}
        onClose={() => setSelectedBook(null)}
        onPurchased={() => {
          fetchBooks();
        }}
      />
    </div>
  );
}
