"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck,
  Heart,
  LogOut,
  Package,
  Save,
  Store,
  Truck,
  UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/AppProvider";
import { formatLkr, SRI_LANKA_DISTRICTS } from "@/lib/sri-lanka";
import type { BookListing, OrderRecord } from "@/lib/types";

export default function ProfilePage() {
  const { user, openAuthModal, signOut, refreshSession, showToast } = useApp();

  const [tab, setTab] = useState<"orders" | "sales" | "wishlist" | "settings">("orders");
  const [buyerOrders, setBuyerOrders] = useState<OrderRecord[]>([]);
  const [sellerOrders, setSellerOrders] = useState<OrderRecord[]>([]);
  const [wishlistBooks, setWishlistBooks] = useState<BookListing[]>([]);

  // Editable seller & buyer profile state
  const [storeName, setStoreName] = useState("");
  const [bio, setBio] = useState("");
  const [sellerDistrict, setSellerDistrict] = useState("Colombo");
  const [sellerCity, setSellerCity] = useState("Colombo 03 (Kollupitiya)");
  const [payoutMethod, setPayoutMethod] = useState<"bank_lk" | "paypal">("bank_lk");
  const [payoutAccount, setPayoutAccount] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    const [bRes, sRes, allBooksRes] = await Promise.all([
      fetch("/api/orders?scope=buyer", { cache: "no-store" }),
      fetch("/api/orders?scope=seller", { cache: "no-store" }),
      fetch("/api/books?includeAll=true", { cache: "no-store" }),
    ]);
    if (bRes.ok) {
      const d = await bRes.json();
      setBuyerOrders(d.orders || []);
    }
    if (sRes.ok) {
      const d = await sRes.json();
      setSellerOrders(d.orders || []);
    }
    if (allBooksRes.ok) {
      const d = await allBooksRes.json();
      const ids = user.buyerProfile?.wishlistIds || [];
      setWishlistBooks((d.books || []).filter((b: BookListing) => ids.includes(b.id)));
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setStoreName(user.sellerProfile?.storeName || `${user.name.split(" ")[0]}'s Books`);
      setBio(user.sellerProfile?.bio || "");
      setSellerDistrict(user.sellerProfile?.district || "Colombo");
      setSellerCity(user.sellerProfile?.city || "Colombo 03 (Kollupitiya)");
      setPayoutMethod(user.sellerProfile?.payoutMethod || "bank_lk");
      setPayoutAccount(user.sellerProfile?.payoutAccount || "");
      setPhone(user.sellerProfile?.phone || user.buyerProfile?.phone || "");
      loadData();
    }
  }, [user, loadData]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_profile",
          enableSeller: true,
          sellerProfile: {
            storeName,
            bio,
            district: sellerDistrict,
            city: sellerCity,
            phone,
            payoutMethod,
            payoutAccount,
          },
          buyerProfile: {
            defaultDistrict: sellerDistrict,
            defaultCity: sellerCity,
            phone,
          },
        }),
      });
      if (res.ok) {
        await refreshSession();
        showToast("Buyer & Seller profile saved");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateFulfillment(
    orderId: string,
    fulfillmentStatus: "dispatched" | "delivered"
  ) {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, fulfillmentStatus }),
    });
    if (res.ok) {
      showToast(`Order marked as ${fulfillmentStatus}`);
      loadData();
    }
  }

  const districtObj =
    SRI_LANKA_DISTRICTS.find((d) => d.name === sellerDistrict) ||
    SRI_LANKA_DISTRICTS[0];

  return (
    <div className="min-h-dvh pb-24 md:pb-16">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 md:pt-12">
        {!user ? (
          <div
            className="rounded-3xl border p-10 sm:p-14 text-center space-y-4"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--bg-elevated)",
            }}
          >
            <p
              className="font-mono-num text-[10px] uppercase tracking-[0.22em]"
              style={{ color: "var(--ink-dim)" }}
            >
              BUYER & SELLER PORTAL
            </p>
            <h1 className="font-serif-editorial text-4xl sm:text-5xl">
              Manage Your LK Books Account
            </h1>
            <p
              className="text-sm max-w-md mx-auto"
              style={{ color: "var(--ink-muted)" }}
            >
              Sign in with Google, Apple, or Microsoft Outlook to track orders, manage your Sri Lanka seller storefront, and view PayPal payout settlements.
            </p>
            <button
              onClick={() => openAuthModal(false)}
              className="px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer"
              style={{
                backgroundColor: "var(--invert-bg)",
                color: "var(--invert-ink)",
              }}
            >
              Sign In to Continue
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Profile Header */}
            <div
              className="rounded-3xl border p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-elevated)",
              }}
            >
              <div className="flex items-center gap-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center font-mono-num text-xl font-bold shrink-0"
                  style={{
                    backgroundColor: "var(--invert-bg)",
                    color: "var(--invert-ink)",
                  }}
                >
                  {user.avatarInitials}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-serif-editorial text-3xl sm:text-4xl">
                      {user.name}
                    </h1>
                    {user.sellerProfile?.verified && (
                      <BadgeCheck className="w-5 h-5" />
                    )}
                  </div>
                  <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                    {user.email}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2 text-[10px] font-mono-num uppercase">
                    <span
                      className="px-2.5 py-0.5 rounded-full border"
                      style={{ borderColor: "var(--border-strong)" }}
                    >
                      AUTH: {user.authProvider}
                    </span>
                    <span
                      className="px-2.5 py-0.5 rounded-full border"
                      style={{ borderColor: "var(--border)" }}
                    >
                      ROLE: {user.role}
                    </span>
                    {user.sellerProfile && (
                      <span
                        className="px-2.5 py-0.5 rounded-full border"
                        style={{ borderColor: "var(--border)" }}
                      >
                        STORE: {user.sellerProfile.storeName}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => openAuthModal(false)}
                  className="px-4 py-2 rounded-full border text-xs font-medium cursor-pointer"
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  Switch Account
                </button>
                <button
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-medium cursor-pointer"
                  style={{ borderColor: "var(--border)" }}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {[
                { id: "orders", label: `Buyer Orders (${buyerOrders.length})`, icon: Package },
                { id: "sales", label: `Seller Sales (${sellerOrders.length})`, icon: Store },
                { id: "wishlist", label: `Saved (${wishlistBooks.length})`, icon: Heart },
                { id: "settings", label: "Profile & Payouts", icon: UserCheck },
              ].map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id as typeof tab)}
                    className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--invert-bg)" : "var(--bg-elevated)",
                      color: active ? "var(--invert-ink)" : "var(--ink-muted)",
                      borderColor: active ? "var(--invert-bg)" : "var(--border)",
                    }}
                  >
                    <t.icon className="w-3.5 h-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            {tab === "orders" && (
              <div className="space-y-3">
                {buyerOrders.length === 0 ? (
                  <div
                    className="rounded-2xl border p-10 text-center text-xs"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--bg-elevated)",
                      color: "var(--ink-dim)",
                    }}
                  >
                    No purchased books yet. Explore the catalog and buy via PayPal.
                  </div>
                ) : (
                  buyerOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--bg-elevated)",
                      }}
                    >
                      <img
                        src={order.bookCover}
                        alt={order.bookTitle}
                        className="w-14 h-20 object-cover rounded shadow shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-num text-xs font-semibold">
                            {order.id}
                          </span>
                          <span
                            className="font-mono-num text-[10px] uppercase px-2 py-0.5 rounded-full border"
                            style={{ borderColor: "var(--border-strong)" }}
                          >
                            {order.fulfillmentStatus}
                          </span>
                        </div>
                        <p className="font-serif-editorial text-xl">
                          {order.bookTitle}
                        </p>
                        <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                          From {order.sellerStoreName} ({order.sellerCity},{" "}
                          {order.sellerDistrict}) → {order.buyerCity},{" "}
                          {order.buyerDistrict}
                        </p>
                        <p
                          className="text-[11px] font-mono-num"
                          style={{ color: "var(--ink-dim)" }}
                        >
                          PayPal {order.paypalCaptureId} · {order.courierLabel}
                        </p>
                      </div>
                      <div className="text-left sm:text-right font-mono-num">
                        <div className="text-sm font-semibold">
                          {formatLkr(order.totalBuyerPayLkr)}
                        </div>
                        <div
                          className="text-[11px]"
                          style={{ color: "var(--ink-dim)" }}
                        >
                          ${order.totalBuyerPayUsd.toFixed(2)} USD
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "sales" && (
              <div className="space-y-3">
                {sellerOrders.length === 0 ? (
                  <div
                    className="rounded-2xl border p-10 text-center text-xs"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--bg-elevated)",
                      color: "var(--ink-dim)",
                    }}
                  >
                    No sales yet. Publish your books in the Seller Studio to start earning.
                  </div>
                ) : (
                  sellerOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-2xl border p-5 space-y-3"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--bg-elevated)",
                      }}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={order.bookCover}
                            alt={order.bookTitle}
                            className="w-12 h-16 object-cover rounded shadow shrink-0"
                          />
                          <div>
                            <p className="font-mono-num text-[11px]" style={{ color: "var(--ink-dim)" }}>
                              {order.id} · Buyer: {order.buyerName} ({order.buyerCity}, {order.buyerDistrict})
                            </p>
                            <p className="font-serif-editorial text-xl">
                              {order.bookTitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {order.fulfillmentStatus === "processing" && (
                            <button
                              onClick={() =>
                                handleUpdateFulfillment(order.id, "dispatched")
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
                              style={{
                                backgroundColor: "var(--invert-bg)",
                                color: "var(--invert-ink)",
                              }}
                            >
                              <Truck className="w-3.5 h-3.5" />
                              Mark Dispatched
                            </button>
                          )}
                          {order.fulfillmentStatus === "dispatched" && (
                            <button
                              onClick={() =>
                                handleUpdateFulfillment(order.id, "delivered")
                              }
                              className="px-3 py-1.5 rounded-full border text-xs font-semibold cursor-pointer"
                              style={{ borderColor: "var(--border-strong)" }}
                            >
                              Confirm Delivered
                            </button>
                          )}
                        </div>
                      </div>

                      <div
                        className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t text-xs font-mono-num"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <div>
                          <div style={{ color: "var(--ink-dim)" }}>BOOK PRICE</div>
                          <div>{formatLkr(order.bookPriceLkr)}</div>
                        </div>
                        <div>
                          <div style={{ color: "var(--ink-dim)" }}>10% MARGIN</div>
                          <div>− {formatLkr(order.platformCommissionLkr)}</div>
                        </div>
                        <div>
                          <div style={{ color: "var(--ink-dim)" }}>YOUR PAYOUT</div>
                          <div className="font-semibold">
                            {formatLkr(order.sellerNetPayoutLkr)}
                          </div>
                        </div>
                        <div>
                          <div style={{ color: "var(--ink-dim)" }}>PAYOUT STATUS</div>
                          <div className="uppercase">
                            {order.payoutStatus === "settled"
                              ? `Settled (${order.payoutReference})`
                              : "Pending Admin Payout"}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "wishlist" && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {wishlistBooks.length === 0 ? (
                  <p
                    className="col-span-full text-center py-10 text-xs"
                    style={{ color: "var(--ink-dim)" }}
                  >
                    Your reading list is empty. Tap the heart icon on any book in the catalog.
                  </p>
                ) : (
                  wishlistBooks.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-2xl border p-3.5"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--bg-elevated)",
                      }}
                    >
                      <div
                        className="rounded-xl p-4 mb-3 flex justify-center"
                        style={{ backgroundColor: "var(--bg-subtle)" }}
                      >
                        <div className="book-cover-frame w-28 aspect-[5/7]">
                          <img
                            src={b.coverImage}
                            alt={b.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                      <p className="font-serif-editorial text-lg line-clamp-1">
                        {b.title}
                      </p>
                      <p className="font-mono-num text-xs mt-0.5">
                        {formatLkr(b.priceLkr)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "settings" && (
              <form
                onSubmit={handleSaveProfile}
                className="rounded-3xl border p-6 sm:p-8 space-y-5 max-w-2xl"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              >
                <h2 className="font-serif-editorial text-3xl">
                  Seller Storefront & Payout Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Seller Store Name</label>
                    <input
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent outline-none"
                      style={{ borderColor: "var(--border-strong)" }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Sri Lanka Phone / WhatsApp</label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+94 77 123 4567"
                      className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent outline-none"
                      style={{ borderColor: "var(--border-strong)" }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">District</label>
                    <select
                      value={sellerDistrict}
                      onChange={(e) => {
                        const d = e.target.value;
                        setSellerDistrict(d);
                        const info = SRI_LANKA_DISTRICTS.find((x) => x.name === d);
                        if (info) setSellerCity(info.cities[0]);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl border text-xs bg-transparent outline-none"
                      style={{ borderColor: "var(--border-strong)" }}
                    >
                      {SRI_LANKA_DISTRICTS.map((d) => (
                        <option key={d.name} value={d.name} className="text-black">
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">City</label>
                    <select
                      value={sellerCity}
                      onChange={(e) => setSellerCity(e.target.value)}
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Payout Method</label>
                    <select
                      value={payoutMethod}
                      onChange={(e) =>
                        setPayoutMethod(e.target.value as "bank_lk" | "paypal")
                      }
                      className="w-full px-3 py-2.5 rounded-xl border text-xs bg-transparent outline-none"
                      style={{ borderColor: "var(--border-strong)" }}
                    >
                      <option value="bank_lk" className="text-black">
                        Sri Lanka Bank Transfer (CEFTS / SLIPS)
                      </option>
                      <option value="paypal" className="text-black">
                        PayPal Account
                      </option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">
                      {payoutMethod === "paypal"
                        ? "PayPal Email"
                        : "Bank Name & Account Number"}
                    </label>
                    <input
                      value={payoutAccount}
                      onChange={(e) => setPayoutAccount(e.target.value)}
                      placeholder={
                        payoutMethod === "paypal"
                          ? "seller@email.com"
                          : "Commercial Bank · 8001234567"
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent outline-none"
                      style={{ borderColor: "var(--border-strong)" }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Storefront Bio</label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent outline-none resize-none"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  style={{
                    backgroundColor: "var(--invert-bg)",
                    color: "var(--invert-ink)",
                  }}
                >
                  <Save className="w-4 h-4" />
                  {saving ? "Saving..." : "Save Profile & Payout Info"}
                </button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
