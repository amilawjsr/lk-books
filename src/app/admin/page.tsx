"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  DollarSign,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/AppProvider";
import { formatLkr } from "@/lib/sri-lanka";
import type {
  BookListing,
  OrderRecord,
  PlatformSettings,
  UserProfile,
} from "@/lib/types";

interface AdminPayload {
  metrics: {
    gmvLkr: number;
    bookVolumeLkr: number;
    platformRevenueLkr: number;
    courierPoolLkr: number;
    pendingPayoutsLkr: number;
    settledPayoutsLkr: number;
    activeBooks: number;
    soldBooks: number;
    totalUsers: number;
    totalSellers: number;
    totalOrders: number;
  };
  users: UserProfile[];
  books: BookListing[];
  orders: OrderRecord[];
  settings: PlatformSettings;
}

export default function AdminPage() {
  const { user, refreshSession, showToast } = useApp();
  const [data, setData] = useState<AdminPayload | null>(null);
  const [tab, setTab] = useState<"ledger" | "catalog" | "users" | "settings">("ledger");
  const [loading, setLoading] = useState(true);
  const [payoutRefs, setPayoutRefs] = useState<Record<string, string>>({});

  // Settings form state
  const [commissionPct, setCommissionPct] = useState("10");
  const [usdRate, setUsdRate] = useState("300");
  const [paypalEmail, setPaypalEmail] = useState("payouts@lkbooks.lk");
  const [sameDistrictFee, setSameDistrictFee] = useState("350");
  const [westernFee, setWesternFee] = useState("400");
  const [islandwideFee, setIslandwideFee] = useState("500");
  const [northEastFee, setNorthEastFee] = useState("600");

  const fetchAdmin = useCallback(async () => {
    if (!user || user.role !== "admin") {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as AdminPayload;
        setData(json);
        setCommissionPct(String(Math.round(json.settings.commissionRate * 100)));
        setUsdRate(String(json.settings.usdToLkrRate));
        setPaypalEmail(json.settings.paypalMerchantEmail);
        setSameDistrictFee(String(json.settings.courierRates.sameDistrict));
        setWesternFee(String(json.settings.courierRates.westernProvince));
        setIslandwideFee(String(json.settings.courierRates.islandwide));
        setNorthEastFee(String(json.settings.courierRates.northEast));
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAdmin();
  }, [fetchAdmin]);

  async function handleQuickAdminLogin() {
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "demo_switch", userId: "usr-admin-1" }),
    });
    if (res.ok) {
      await refreshSession();
      showToast("Signed in as Platform Admin (Amila Wijesooriya)");
    }
  }

  async function handleSettlePayout(orderId: string) {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId,
        settlePayout: true,
        payoutReference: payoutRefs[orderId] || undefined,
      }),
    });
    if (res.ok) {
      showToast(`Payout settled for ${orderId}`);
      fetchAdmin();
    }
  }

  async function handleVerifySeller(targetUserId: string, verified: boolean) {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "verify_seller",
        targetUserId,
        verified,
      }),
    });
    if (res.ok) {
      showToast(verified ? "Seller verified" : "Seller verification revoked");
      fetchAdmin();
    }
  }

  async function handleToggleBookStatus(book: BookListing) {
    const nextStatus = book.status === "active" ? "archived" : "active";
    const res = await fetch(`/api/books/${book.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      showToast(`Listing set to ${nextStatus}`);
      fetchAdmin();
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_settings",
        settings: {
          commissionRate: Math.max(0.01, Math.min(0.5, Number(commissionPct) / 100)),
          usdToLkrRate: Math.max(100, Number(usdRate)),
          paypalMerchantEmail: paypalEmail,
          courierRates: {
            sameDistrict: Number(sameDistrictFee),
            westernProvince: Number(westernFee),
            islandwide: Number(islandwideFee),
            northEast: Number(northEastFee),
          },
        },
      }),
    });
    if (res.ok) {
      showToast("Platform economics & PayPal settings updated");
      fetchAdmin();
    }
  }

  return (
    <div className="min-h-dvh pb-24 md:pb-16">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 md:pt-12">
        {!user || user.role !== "admin" ? (
          <div
            className="rounded-3xl border p-10 sm:p-14 text-center space-y-4 max-w-2xl mx-auto"
            style={{
              borderColor: "var(--border-strong)",
              backgroundColor: "var(--bg-elevated)",
            }}
          >
            <ShieldCheck className="w-10 h-10 mx-auto" />
            <p
              className="font-mono-num text-[10px] uppercase tracking-[0.22em]"
              style={{ color: "var(--ink-dim)" }}
            >
              RESTRICTED COMMAND CENTER
            </p>
            <h1 className="font-serif-editorial text-4xl">
              LK Books Admin Panel
            </h1>
            <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
              Manage incoming PayPal payments, 10% platform margins, Sri Lanka courier fees, seller payout disbursements, and verified accounts.
            </p>
            <button
              onClick={handleQuickAdminLogin}
              className="px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer"
              style={{
                backgroundColor: "var(--invert-bg)",
                color: "var(--invert-ink)",
              }}
            >
              Sign In as Admin (Amila Wijesooriya)
            </button>
          </div>
        ) : loading || !data ? (
          <div className="py-20 text-center font-mono-num text-xs" style={{ color: "var(--ink-dim)" }}>
            Loading Admin Telemetry...
          </div>
        ) : (
          <div className="space-y-8">
            <div
              className="pb-6 border-b flex flex-col sm:flex-row sm:items-end justify-between gap-4"
              style={{ borderColor: "var(--border)" }}
            >
              <div>
                <p
                  className="font-mono-num text-[10px] uppercase tracking-[0.22em]"
                  style={{ color: "var(--ink-dim)" }}
                >
                  PLATFORM OPERATIONS · PAYPAL ESCROW & PAYOUTS
                </p>
                <h1 className="font-serif-editorial text-4xl sm:text-5xl mt-1">
                  Admin Command Center
                </h1>
              </div>
              <div className="font-mono-num text-xs" style={{ color: "var(--ink-dim)" }}>
                Merchant PayPal: <strong>{data.settings.paypalMerchantEmail}</strong>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: "GROSS PAYPAL VOLUME",
                  value: formatLkr(data.metrics.gmvLkr),
                  sub: `${data.metrics.totalOrders} paid orders`,
                },
                {
                  label: "10% PLATFORM MARGIN",
                  value: formatLkr(data.metrics.platformRevenueLkr),
                  sub: "Retained net revenue",
                },
                {
                  label: "PENDING SELLER PAYOUTS",
                  value: formatLkr(data.metrics.pendingPayoutsLkr),
                  sub: `Settled: ${formatLkr(data.metrics.settledPayoutsLkr)}`,
                },
                {
                  label: "ISLANDWIDE CATALOG",
                  value: `${data.metrics.activeBooks} Active`,
                  sub: `${data.metrics.totalSellers} sellers · ${data.metrics.totalUsers} users`,
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border p-5 space-y-1.5"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--bg-elevated)",
                  }}
                >
                  <p
                    className="font-mono-num text-[10px] tracking-[0.18em]"
                    style={{ color: "var(--ink-dim)" }}
                  >
                    {kpi.label}
                  </p>
                  <p className="font-mono-num text-xl sm:text-2xl font-semibold">
                    {kpi.value}
                  </p>
                  <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    {kpi.sub}
                  </p>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {[
                { id: "ledger", label: `PayPal & Payout Ledger (${data.orders.length})`, icon: DollarSign },
                { id: "catalog", label: `Catalog (${data.books.length})`, icon: BookOpen },
                { id: "users", label: `Users & Sellers (${data.users.length})`, icon: Users },
                { id: "settings", label: "Commission & Courier Rates", icon: Settings },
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

            {/* Tab 1: PayPal Escrow & Seller Payout Settlement Ledger */}
            {tab === "ledger" && (
              <div className="space-y-3">
                {data.orders.map((order) => {
                  const seller = data.users.find((u) => u.id === order.sellerId);
                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border p-5 space-y-4"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--bg-elevated)",
                      }}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={order.bookCover}
                            alt={order.bookTitle}
                            className="w-12 h-16 object-cover rounded shadow shrink-0"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2 font-mono-num text-[11px]">
                              <span className="font-semibold">{order.id}</span>
                              <span style={{ color: "var(--ink-dim)" }}>
                                PayPal: {order.paypalCaptureId}
                              </span>
                              <span
                                className="px-2 py-0.5 rounded-full border uppercase text-[10px]"
                                style={{ borderColor: "var(--border-strong)" }}
                              >
                                {order.fulfillmentStatus}
                              </span>
                            </div>
                            <h3 className="font-serif-editorial text-2xl mt-0.5">
                              {order.bookTitle}
                            </h3>
                            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                              Seller: <strong>{order.sellerName}</strong> ({order.sellerDistrict}) · Buyer:{" "}
                              <strong>{order.buyerName}</strong> ({order.buyerDistrict})
                            </p>
                          </div>
                        </div>

                        {order.payoutStatus === "settled" ? (
                          <div
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-mono-num self-start"
                            style={{ borderColor: "var(--border-strong)" }}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Settled · {order.payoutReference}
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              value={payoutRefs[order.id] || ""}
                              onChange={(e) =>
                                setPayoutRefs((prev) => ({
                                  ...prev,
                                  [order.id]: e.target.value,
                                }))
                              }
                              placeholder="Bank / PayPal TXN Ref"
                              className="px-3 py-2 rounded-xl border text-xs font-mono-num bg-transparent outline-none"
                              style={{ borderColor: "var(--border-strong)" }}
                            />
                            <button
                              onClick={() => handleSettlePayout(order.id)}
                              className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                              style={{
                                backgroundColor: "var(--invert-bg)",
                                color: "var(--invert-ink)",
                              }}
                            >
                              Disburse {formatLkr(order.sellerNetPayoutLkr)}
                            </button>
                          </div>
                        )}
                      </div>

                      <div
                        className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t text-xs font-mono-num"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <div>
                          <div style={{ color: "var(--ink-dim)" }}>BUYER PAID</div>
                          <div>
                            {formatLkr(order.totalBuyerPayLkr)} ($
                            {order.totalBuyerPayUsd.toFixed(2)})
                          </div>
                        </div>
                        <div>
                          <div style={{ color: "var(--ink-dim)" }}>COURIER</div>
                          <div>{formatLkr(order.courierFeeLkr)}</div>
                        </div>
                        <div>
                          <div style={{ color: "var(--ink-dim)" }}>10% MARGIN</div>
                          <div className="font-semibold">
                            {formatLkr(order.platformCommissionLkr)}
                          </div>
                        </div>
                        <div>
                          <div style={{ color: "var(--ink-dim)" }}>SELLER PAYOUT</div>
                          <div className="font-semibold">
                            {formatLkr(order.sellerNetPayoutLkr)}
                          </div>
                        </div>
                        <div>
                          <div style={{ color: "var(--ink-dim)" }}>PAYOUT ACCOUNT</div>
                          <div className="truncate">
                            {seller?.sellerProfile?.payoutAccount || "Not set"}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tab 2: Catalog Moderation */}
            {tab === "catalog" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.books.map((book) => (
                  <div
                    key={book.id}
                    className="rounded-2xl border p-4 flex items-center gap-3.5"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--bg-elevated)",
                    }}
                  >
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="w-12 h-16 object-cover rounded shadow shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-serif-editorial text-lg truncate">
                        {book.title}
                      </p>
                      <p
                        className="text-[11px] font-mono-num"
                        style={{ color: "var(--ink-dim)" }}
                      >
                        {formatLkr(book.priceLkr)} · {book.city}, {book.district} ·{" "}
                        {book.sellerStoreName}
                      </p>
                    </div>
                    <button
                      onClick={() => handleToggleBookStatus(book)}
                      className="px-3 py-1.5 rounded-full border text-[11px] font-mono-num uppercase cursor-pointer"
                      style={{
                        borderColor: "var(--border-strong)",
                        backgroundColor:
                          book.status === "active"
                            ? "var(--invert-bg)"
                            : "transparent",
                        color:
                          book.status === "active"
                            ? "var(--invert-ink)"
                            : "var(--ink-muted)",
                      }}
                    >
                      {book.status}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 3: Users & Seller Verification */}
            {tab === "users" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.users.map((u) => (
                  <div
                    key={u.id}
                    className="rounded-2xl border p-4 flex items-center justify-between gap-3"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--bg-elevated)",
                    }}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold truncate">
                          {u.name}
                        </span>
                        {u.sellerProfile?.verified && (
                          <BadgeCheck className="w-4 h-4 shrink-0" />
                        )}
                      </div>
                      <p
                        className="text-xs truncate"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        {u.email}
                      </p>
                      <p
                        className="text-[10px] font-mono-num uppercase mt-1"
                        style={{ color: "var(--ink-dim)" }}
                      >
                        {u.role} · {u.authProvider}
                        {u.sellerProfile
                          ? ` · ${u.sellerProfile.district} · ${u.sellerProfile.totalSales} sales`
                          : ""}
                      </p>
                    </div>

                    {u.sellerProfile && (
                      <button
                        onClick={() =>
                          handleVerifySeller(u.id, !u.sellerProfile?.verified)
                        }
                        className="shrink-0 px-3 py-1.5 rounded-full border text-xs font-medium cursor-pointer"
                        style={{
                          borderColor: "var(--border-strong)",
                          backgroundColor: u.sellerProfile.verified
                            ? "var(--invert-bg)"
                            : "transparent",
                          color: u.sellerProfile.verified
                            ? "var(--invert-ink)"
                            : "var(--ink)",
                        }}
                      >
                        {u.sellerProfile.verified ? "Verified" : "Verify Seller"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Tab 4: Platform Commission, PayPal & Courier Rates */}
            {tab === "settings" && (
              <form
                onSubmit={handleSaveSettings}
                className="rounded-3xl border p-6 sm:p-8 space-y-5 max-w-2xl"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              >
                <h2 className="font-serif-editorial text-3xl">
                  PayPal, Margin & Sri Lanka Courier Settings
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Platform Margin (%)</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={commissionPct}
                      onChange={(e) => setCommissionPct(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono-num bg-transparent outline-none"
                      style={{ borderColor: "var(--border-strong)" }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">USD → LKR Rate</label>
                    <input
                      type="number"
                      min={100}
                      value={usdRate}
                      onChange={(e) => setUsdRate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono-num bg-transparent outline-none"
                      style={{ borderColor: "var(--border-strong)" }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">PayPal Receiver Email</label>
                    <input
                      type="email"
                      value={paypalEmail}
                      onChange={(e) => setPaypalEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent outline-none"
                      style={{ borderColor: "var(--border-strong)" }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {[
                    { label: "Same District (LKR)", val: sameDistrictFee, set: setSameDistrictFee },
                    { label: "Western Prov. (LKR)", val: westernFee, set: setWesternFee },
                    { label: "Islandwide (LKR)", val: islandwideFee, set: setIslandwideFee },
                    { label: "North / East (LKR)", val: northEastFee, set: setNorthEastFee },
                  ].map((f) => (
                    <div key={f.label} className="space-y-1">
                      <label className="text-[11px] font-medium">{f.label}</label>
                      <input
                        type="number"
                        value={f.val}
                        onChange={(e) => f.set(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border text-xs font-mono-num bg-transparent outline-none"
                        style={{ borderColor: "var(--border-strong)" }}
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  style={{
                    backgroundColor: "var(--invert-bg)",
                    color: "var(--invert-ink)",
                  }}
                >
                  Save Platform Economics
                </button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
