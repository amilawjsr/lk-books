"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calculator,
  CheckCircle2,
  ImagePlus,
  MapPin,
  Store,
  Trash2,
  Upload,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/AppProvider";
import {
  BOOK_CATEGORIES,
  BOOK_CONDITIONS,
  formatLkr,
  SRI_LANKA_DISTRICTS,
} from "@/lib/sri-lanka";
import type { BookCondition, BookListing } from "@/lib/types";

const SAMPLE_COVERS = [
  { label: "Violet Moons", url: "/covers/seven-moons.svg" },
  { label: "Emerald Lagoon", url: "/covers/madol-doova.svg" },
  { label: "Amber Cinnamon", url: "/covers/cinnamon-gardens.svg" },
  { label: "Cobalt Waves", url: "/covers/running-in-the-family.svg" },
  { label: "Crimson Arch", url: "/covers/design-of-everyday-things.svg" },
  { label: "Teal Blueprint", url: "/covers/al-combined-maths.svg" },
];

export default function SellPage() {
  const router = useRouter();
  const { user, openAuthModal, refreshSession, showToast } = useApp();

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [category, setCategory] = useState<string>(BOOK_CATEGORIES[0]);
  const [condition, setCondition] = useState<BookCondition>("Pre-Loved");
  const [language, setLanguage] = useState<"English" | "Sinhala" | "Tamil" | "Bilingual">("English");
  const [priceLkr, setPriceLkr] = useState("2000");
  const [originalPriceLkr, setOriginalPriceLkr] = useState("");
  const [district, setDistrict] = useState(
    user?.sellerProfile?.district || "Colombo"
  );
  const [city, setCity] = useState(
    user?.sellerProfile?.city || "Colombo 03 (Kollupitiya)"
  );
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState(SAMPLE_COVERS[0].url);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [myBooks, setMyBooks] = useState<BookListing[]>([]);

  const loadMyBooks = useCallback(async () => {
    if (!user) return;
    const res = await fetch(`/api/books?sellerId=${user.id}&includeAll=true`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setMyBooks(data.books || []);
    }
  }, [user]);

  useEffect(() => {
    loadMyBooks();
  }, [loadMyBooks]);

  const districtObj = useMemo(
    () =>
      SRI_LANKA_DISTRICTS.find((d) => d.name === district) ||
      SRI_LANKA_DISTRICTS[0],
    [district]
  );

  const numericPrice = Math.max(0, Number(priceLkr) || 0);
  const commissionLkr = Math.round(numericPrice * 0.1);
  const sellerPayoutLkr = numericPrice - commissionLkr;

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCoverImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      openAuthModal(true);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          author,
          isbn,
          category,
          condition,
          language,
          priceLkr: Number(priceLkr),
          originalPriceLkr: originalPriceLkr ? Number(originalPriceLkr) : undefined,
          district,
          city,
          description,
          coverImage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not publish listing.");
        return;
      }
      await refreshSession();
      await loadMyBooks();
      setTitle("");
      setAuthor("");
      setIsbn("");
      setDescription("");
      setOriginalPriceLkr("");
      showToast(`"${data.book.title}" published live in ${city}, ${district}!`);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteBook(id: string) {
    const res = await fetch(`/api/books/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Listing removed");
      loadMyBooks();
    }
  }

  return (
    <div className="min-h-dvh pb-24 md:pb-16">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 md:pt-12">
        <div
          className="pb-8 border-b flex flex-col md:flex-row md:items-end justify-between gap-4"
          style={{ borderColor: "var(--border)" }}
        >
          <div>
            <p
              className="font-mono-num text-[10px] uppercase tracking-[0.22em]"
              style={{ color: "var(--ink-dim)" }}
            >
              SELLER STUDIO · SRI LANKA
            </p>
            <h1 className="font-serif-editorial text-4xl sm:text-5xl mt-1">
              Publish a Book Across Sri Lanka
            </h1>
          </div>

          {!user && (
            <button
              onClick={() => openAuthModal(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer self-start"
              style={{
                backgroundColor: "var(--invert-bg)",
                color: "var(--invert-ink)",
              }}
            >
              <Store className="w-4 h-4" />
              Sign in with Google / Apple / Outlook
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
          {/* Left: Publishing Form */}
          <form
            onSubmit={handlePublish}
            className="lg:col-span-7 rounded-3xl border p-6 sm:p-8 space-y-6"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--bg-elevated)",
            }}
          >
            {/* Cover Photo Upload */}
            <div className="space-y-3">
              <label className="text-xs font-semibold uppercase tracking-wider font-mono-num">
                Book Photo (Displayed in Full Color)
              </label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                <div
                  className="p-4 rounded-2xl border shrink-0"
                  style={{
                    backgroundColor: "var(--bg-subtle)",
                    borderColor: "var(--border)",
                  }}
                >
                  <div className="book-cover-frame w-28 aspect-[5/7]">
                    <img
                      src={coverImage}
                      alt="Book cover preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="flex-1 space-y-3">
                  <label
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer"
                    style={{
                      borderColor: "var(--border-strong)",
                      backgroundColor: "var(--bg)",
                    }}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photo from Device
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>

                  <div>
                    <p
                      className="text-[11px] mb-1.5 flex items-center gap-1"
                      style={{ color: "var(--ink-dim)" }}
                    >
                      <ImagePlus className="w-3 h-3" /> Or preview with a sample cover:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {SAMPLE_COVERS.map((c) => (
                        <button
                          key={c.url}
                          type="button"
                          onClick={() => setCoverImage(c.url)}
                          className="px-2.5 py-1 rounded-full border text-[10px] font-mono-num cursor-pointer"
                          style={{
                            borderColor:
                              coverImage === c.url
                                ? "var(--ink)"
                                : "var(--border)",
                            backgroundColor:
                              coverImage === c.url
                                ? "var(--invert-bg)"
                                : "transparent",
                            color:
                              coverImage === c.url
                                ? "var(--invert-ink)"
                                : "var(--ink-muted)",
                          }}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Book Core Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Book Title *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Chinaman: The Legend of Pradeep Mathew"
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent outline-none"
                  style={{ borderColor: "var(--border-strong)" }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Author *</label>
                <input
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Shehan Karunatilaka"
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent outline-none"
                  style={{ borderColor: "var(--border-strong)" }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border text-xs bg-transparent outline-none"
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  {BOOK_CATEGORIES.map((c) => (
                    <option key={c} value={c} className="text-black">
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium">Condition *</label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as BookCondition)}
                  className="w-full px-3 py-2.5 rounded-xl border text-xs bg-transparent outline-none"
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  {BOOK_CONDITIONS.map((c) => (
                    <option key={c} value={c} className="text-black">
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium">Language</label>
                <select
                  value={language}
                  onChange={(e) =>
                    setLanguage(
                      e.target.value as "English" | "Sinhala" | "Tamil" | "Bilingual"
                    )
                  }
                  className="w-full px-3 py-2.5 rounded-xl border text-xs bg-transparent outline-none"
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  {["English", "Sinhala", "Tamil", "Bilingual"].map((l) => (
                    <option key={l} value={l} className="text-black">
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Selling Price (LKR) *</label>
                <input
                  required
                  type="number"
                  min={100}
                  step={50}
                  value={priceLkr}
                  onChange={(e) => setPriceLkr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono-num bg-transparent outline-none"
                  style={{ borderColor: "var(--border-strong)" }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">
                  Original Retail Price (Optional)
                </label>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={originalPriceLkr}
                  onChange={(e) => setOriginalPriceLkr(e.target.value)}
                  placeholder="e.g. 3500"
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono-num bg-transparent outline-none"
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">ISBN (Optional)</label>
                <input
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  placeholder="978-..."
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono-num bg-transparent outline-none"
                  style={{ borderColor: "var(--border)" }}
                />
              </div>
            </div>

            {/* Mandatory Sri Lanka Location */}
            <div
              className="rounded-2xl border p-4 space-y-3"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg)",
              }}
            >
              <div className="flex items-center gap-2 text-xs font-semibold">
                <MapPin className="w-4 h-4" />
                Book Dispatch Location in Sri Lanka (Required)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={district}
                  onChange={(e) => {
                    const d = e.target.value;
                    setDistrict(d);
                    const info = SRI_LANKA_DISTRICTS.find((x) => x.name === d);
                    if (info) setCity(info.cities[0]);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border text-xs bg-transparent outline-none"
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  {SRI_LANKA_DISTRICTS.map((d) => (
                    <option key={d.name} value={d.name} className="text-black">
                      {d.name} District ({d.province})
                    </option>
                  ))}
                </select>

                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border text-xs bg-transparent outline-none"
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  {districtObj.cities.map((c) => (
                    <option key={c} value={c} className="text-black">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Description & Condition Notes</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mention edition, hardcover/paperback, page condition, or pickup notes..."
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent outline-none resize-none"
                style={{ borderColor: "var(--border)" }}
              />
            </div>

            {error && (
              <p
                className="text-xs px-3.5 py-2.5 rounded-xl border"
                style={{ borderColor: "var(--border-strong)" }}
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              style={{
                backgroundColor: "var(--invert-bg)",
                color: "var(--invert-ink)",
              }}
            >
              <CheckCircle2 className="w-4 h-4" />
              {submitting
                ? "Publishing..."
                : user
                  ? `Publish Book in ${city}, ${district}`
                  : "Sign In & Publish Book"}
            </button>
          </form>

          {/* Right: Live 10% Margin Calculator + Seller Listings */}
          <div className="lg:col-span-5 space-y-6">
            <div
              className="rounded-3xl border p-6 space-y-4"
              style={{
                borderColor: "var(--border-strong)",
                backgroundColor: "var(--bg-elevated)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--ink-dim)" }}>
                  TRANSPARENT ECONOMICS
                </span>
                <Calculator className="w-4 h-4" />
              </div>

              <h2 className="font-serif-editorial text-3xl">
                Seller Payout Breakdown
              </h2>

              <div className="space-y-2.5 text-xs font-mono-num">
                <div className="flex justify-between">
                  <span style={{ color: "var(--ink-muted)" }}>Your Listed Price</span>
                  <span>{formatLkr(numericPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--ink-muted)" }}>
                    LK Books Platform Margin (10%)
                  </span>
                  <span>− {formatLkr(commissionLkr)}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--ink-muted)" }}>
                    Sri Lanka Courier Fee
                  </span>
                  <span>Paid by Buyer</span>
                </div>
                <div
                  className="pt-3 border-t flex justify-between text-base font-semibold"
                  style={{ borderColor: "var(--border)" }}
                >
                  <span>Your Net Payout (90%)</span>
                  <span>{formatLkr(sellerPayoutLkr)}</span>
                </div>
              </div>

              <p className="text-[11px] leading-relaxed" style={{ color: "var(--ink-dim)" }}>
                Buyers pay book price + Sri Lanka courier (LKR 350–600 based on district) via PayPal. Once dispatched, LK Books settles your 90% payout to your Sri Lankan bank or PayPal account.
              </p>
            </div>

            {/* Seller's Active Listings */}
            <div
              className="rounded-3xl border p-6 space-y-4"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-elevated)",
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-serif-editorial text-2xl">
                  Your Published Books ({myBooks.length})
                </h3>
                <button
                  type="button"
                  onClick={() => router.push("/")}
                  className="text-xs underline underline-offset-4 cursor-pointer"
                >
                  View Storefront
                </button>
              </div>

              {!user ? (
                <p className="text-xs" style={{ color: "var(--ink-dim)" }}>
                  Sign in to manage your published books and seller storefront.
                </p>
              ) : myBooks.length === 0 ? (
                <p className="text-xs" style={{ color: "var(--ink-dim)" }}>
                  You haven&apos;t listed any books yet. Publish your first book using the form.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {myBooks.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl border"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--bg)",
                      }}
                    >
                      <img
                        src={b.coverImage}
                        alt={b.title}
                        className="w-10 h-14 object-cover rounded shadow-sm shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate">{b.title}</p>
                        <p
                          className="text-[11px] font-mono-num"
                          style={{ color: "var(--ink-dim)" }}
                        >
                          {formatLkr(b.priceLkr)} · {b.city}, {b.district}
                        </p>
                      </div>
                      <span
                        className="text-[10px] font-mono-num uppercase px-2 py-0.5 rounded-full border"
                        style={{ borderColor: "var(--border)" }}
                      >
                        {b.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteBook(b.id)}
                        aria-label="Delete listing"
                        className="p-1.5 rounded-lg border cursor-pointer"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
