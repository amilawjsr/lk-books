"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  CheckCircle2,
  Heart,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import {
  calculateOrderBreakdown,
  formatLkr,
  SRI_LANKA_DISTRICTS,
} from "@/lib/sri-lanka";
import type { BookListing, OrderRecord, PlatformSettings } from "@/lib/types";
import { useApp } from "./AppProvider";

interface BookDetailModalProps {
  book: BookListing | null;
  settings: PlatformSettings | null;
  onClose: () => void;
  onPurchased: (order: OrderRecord) => void;
}

export function BookDetailModal({
  book,
  settings,
  onClose,
  onPurchased,
}: BookDetailModalProps) {
  const { user, openAuthModal, toggleWishlist, showToast } = useApp();

  const [buyerDistrict, setBuyerDistrict] = useState(
    user?.buyerProfile?.defaultDistrict || "Colombo"
  );
  const [buyerCity, setBuyerCity] = useState(
    user?.buyerProfile?.defaultCity || "Colombo 03 (Kollupitiya)"
  );
  const [buyerAddress, setBuyerAddress] = useState(
    user?.buyerProfile?.defaultAddress || ""
  );
  const [buyerPhone, setBuyerPhone] = useState(
    user?.buyerProfile?.phone || "+94 77 "
  );

  const [checkoutStep, setCheckoutStep] = useState<
    "details" | "paypal_review" | "success"
  >("details");
  const [paypalOrderId, setPaypalOrderId] = useState<string | null>(null);
  const [merchantEmail, setMerchantEmail] = useState("payouts@lkbooks.lk");
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const districtObj = useMemo(
    () => SRI_LANKA_DISTRICTS.find((d) => d.name === buyerDistrict) || SRI_LANKA_DISTRICTS[0],
    [buyerDistrict]
  );

  const breakdown = useMemo(() => {
    if (!book) return null;
    return calculateOrderBreakdown(
      book.priceLkr,
      book.district,
      buyerDistrict,
      settings?.commissionRate ?? 0.1,
      settings?.usdToLkrRate ?? 300,
      settings?.courierRates
    );
  }, [book, buyerDistrict, settings]);

  if (!book || !breakdown) return null;

  const isWishlisted = Boolean(user?.buyerProfile?.wishlistIds?.includes(book.id));

  async function handleStartPayPal() {
    if (!book) return;
    if (!user) {
      openAuthModal(false);
      return;
    }
    if (!buyerAddress.trim() || !buyerPhone.trim()) {
      setError("Please enter your Sri Lanka delivery address and phone number.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/paypal/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: book.id,
          buyerDistrict,
          buyerCity,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to initialize PayPal checkout.");
        return;
      }
      setPaypalOrderId(data.paypalOrderId);
      setMerchantEmail(data.merchantEmail || "payouts@lkbooks.lk");
      setCheckoutStep("paypal_review");
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmPayPal() {
    if (!book || !paypalOrderId) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/paypal/capture-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paypalOrderId,
          bookId: book.id,
          buyerDistrict,
          buyerCity,
          buyerAddress,
          buyerPhone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Payment capture failed.");
        return;
      }
      setCompletedOrder(data.order);
      setCheckoutStep("success");
      onPurchased(data.order);
      showToast(`Order ${data.order.id} confirmed via PayPal`);
    } finally {
      setBusy(false);
    }
  }

  function handleResetAndClose() {
    setCheckoutStep("details");
    setPaypalOrderId(null);
    setCompletedOrder(null);
    setError(null);
    onClose();
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6 bg-black/65 backdrop-blur-sm"
        onClick={handleResetAndClose}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={book.title}
          initial={{ y: 48, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 48, opacity: 0 }}
          transition={{ type: "spring", damping: 28, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full md:max-w-4xl rounded-t-3xl md:rounded-3xl border overflow-hidden shadow-2xl max-h-[93dvh] flex flex-col"
          style={{
            backgroundColor: "var(--surface-solid)",
            borderColor: "var(--border-strong)",
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-5 sm:px-6 py-4 border-b shrink-0"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="flex items-center gap-2 text-[11px] font-mono-num uppercase tracking-[0.18em]">
              <span>{book.category}</span>
              <span style={{ color: "var(--ink-dim)" }}>/</span>
              <span style={{ color: "var(--ink-dim)" }}>
                {book.city}, {book.district}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleWishlist(book.id)}
                className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer"
                style={{ borderColor: "var(--border)" }}
                aria-label="Toggle wishlist"
              >
                <Heart
                  className="w-3.5 h-3.5"
                  fill={isWishlisted ? "currentColor" : "none"}
                />
              </button>
              <button
                onClick={handleResetAndClose}
                className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer"
                style={{ borderColor: "var(--border)" }}
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="overflow-y-auto p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-7">
            {/* Left: Full Color Book Showcase */}
            <div className="md:col-span-5 flex flex-col items-center">
              <div
                className="w-full rounded-2xl p-8 flex items-center justify-center border"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="book-cover-frame w-52 sm:w-56 aspect-[5/7]">
                  <img
                    src={book.coverImage}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Seller Card */}
              <div
                className="w-full mt-4 p-4 rounded-2xl border space-y-2"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--bg)",
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold">
                      {book.sellerStoreName}
                    </span>
                    {book.sellerVerified && <BadgeCheck className="w-3.5 h-3.5" />}
                  </div>
                  <span
                    className="font-mono-num text-[10px] uppercase px-2 py-0.5 rounded-full border"
                    style={{ borderColor: "var(--border)" }}
                  >
                    {book.condition}
                  </span>
                </div>
                <p
                  className="text-xs flex items-center gap-1.5"
                  style={{ color: "var(--ink-muted)" }}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Dispatched from {book.city}, {book.district} District
                </p>
                <div
                  className="flex flex-wrap gap-3 pt-1 text-[11px] font-mono-num"
                  style={{ color: "var(--ink-dim)" }}
                >
                  {book.language && <span>LANG: {book.language}</span>}
                  {book.pages && <span>{book.pages} PAGES</span>}
                  {book.isbn && <span>ISBN {book.isbn}</span>}
                </div>
              </div>
            </div>

            {/* Right: Details + Courier + PayPal Checkout */}
            <div className="md:col-span-7 flex flex-col">
              {checkoutStep === "success" && completedOrder ? (
                <div className="space-y-5 py-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono-num uppercase border"
                    style={{
                      backgroundColor: "var(--invert-bg)",
                      color: "var(--invert-ink)",
                    }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    PayPal Payment Captured
                  </div>
                  <h2 className="font-serif-editorial text-4xl">
                    Order {completedOrder.id} Confirmed
                  </h2>
                  <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
                    Your payment was received into LK Books PayPal Escrow. The seller in{" "}
                    <strong>
                      {completedOrder.sellerCity}, {completedOrder.sellerDistrict}
                    </strong>{" "}
                    has been notified to dispatch via{" "}
                    <strong>{completedOrder.courierLabel}</strong>.
                  </p>

                  <div
                    className="rounded-2xl border p-4 space-y-2 text-xs font-mono-num"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--bg)",
                    }}
                  >
                    <div className="flex justify-between">
                      <span style={{ color: "var(--ink-dim)" }}>PAYPAL CAPTURE ID</span>
                      <span>{completedOrder.paypalCaptureId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: "var(--ink-dim)" }}>TOTAL PAID</span>
                      <span>
                        {formatLkr(completedOrder.totalBuyerPayLkr)} ($
                        {completedOrder.totalBuyerPayUsd.toFixed(2)} USD)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: "var(--ink-dim)" }}>DELIVERY TO</span>
                      <span>
                        {completedOrder.buyerCity}, {completedOrder.buyerDistrict}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: "var(--ink-dim)" }}>SELLER PAYOUT (90%)</span>
                      <span>Queued for Admin Settlement</span>
                    </div>
                  </div>

                  <button
                    onClick={handleResetAndClose}
                    className="w-full py-3 rounded-xl text-xs font-semibold tracking-wide cursor-pointer"
                    style={{
                      backgroundColor: "var(--invert-bg)",
                      color: "var(--invert-ink)",
                    }}
                  >
                    Return to LK Books Catalog
                  </button>
                </div>
              ) : checkoutStep === "paypal_review" ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--ink-dim)" }}>
                      PAYPAL GATEWAY CHECKOUT
                    </span>
                    <span className="font-mono-num text-[10px] px-2 py-0.5 rounded border" style={{ borderColor: "var(--border)" }}>
                      {paypalOrderId}
                    </span>
                  </div>

                  <h2 className="font-serif-editorial text-3xl">
                    Authorize PayPal Payment
                  </h2>

                  <div
                    className="rounded-2xl border p-4 space-y-2.5 text-xs"
                    style={{
                      borderColor: "var(--border-strong)",
                      backgroundColor: "var(--bg)",
                    }}
                  >
                    <div className="flex justify-between">
                      <span style={{ color: "var(--ink-muted)" }}>Merchant PayPal</span>
                      <span className="font-mono-num font-semibold">{merchantEmail}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: "var(--ink-muted)" }}>Book ({book.title})</span>
                      <span className="font-mono-num">{formatLkr(breakdown.bookPriceLkr)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: "var(--ink-muted)" }}>{breakdown.courierLabel}</span>
                      <span className="font-mono-num">{formatLkr(breakdown.courierFeeLkr)}</span>
                    </div>
                    <div
                      className="pt-2.5 border-t flex justify-between text-sm font-mono-num font-semibold"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <span>Total Charge</span>
                      <span>
                        {formatLkr(breakdown.totalBuyerPayLkr)} (~$
                        {breakdown.totalBuyerPayUsd.toFixed(2)} USD)
                      </span>
                    </div>
                  </div>

                  <div
                    className="rounded-xl border p-3 text-[11px] flex items-start gap-2.5"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--bg-subtle)",
                      color: "var(--ink-muted)",
                    }}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Funds settle to the LK Books PayPal account. After courier dispatch, LK Books retains a{" "}
                      <strong>10% platform margin ({formatLkr(breakdown.platformCommissionLkr)})</strong> and disburses{" "}
                      <strong>{formatLkr(breakdown.sellerNetPayoutLkr)}</strong> directly to the seller.
                    </span>
                  </div>

                  {error && (
                    <p className="text-xs font-medium px-3 py-2 rounded-lg border" style={{ borderColor: "var(--border-strong)" }}>
                      {error}
                    </p>
                  )}

                  <div className="flex gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep("details")}
                      className="px-4 py-3 rounded-xl border text-xs font-medium cursor-pointer"
                      style={{ borderColor: "var(--border)" }}
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleConfirmPayPal}
                      className="flex-1 py-3 rounded-xl text-xs font-semibold tracking-wide flex items-center justify-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: "var(--invert-bg)",
                        color: "var(--invert-ink)",
                      }}
                    >
                      <Lock className="w-3.5 h-3.5" />
                      {busy
                        ? "Capturing via PayPal..."
                        : `Pay $${breakdown.totalBuyerPayUsd.toFixed(2)} USD via PayPal`}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <h2 className="font-serif-editorial text-3xl sm:text-4xl leading-tight">
                      {book.title}
                    </h2>
                    <p
                      className="text-sm mt-1"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      by {book.author}
                    </p>
                  </div>

                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    {book.description}
                  </p>

                  {/* Sri Lanka Delivery & Courier Calculator */}
                  <div
                    className="rounded-2xl border p-4 space-y-3"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--bg)",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5" />
                        Sri Lanka Courier & Delivery
                      </span>
                      <span
                        className="font-mono-num text-[10px] uppercase"
                        style={{ color: "var(--ink-dim)" }}
                      >
                        {breakdown.courierEta}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <select
                        value={buyerDistrict}
                        onChange={(e) => {
                          const d = e.target.value;
                          setBuyerDistrict(d);
                          const info = SRI_LANKA_DISTRICTS.find((x) => x.name === d);
                          if (info) setBuyerCity(info.cities[0]);
                        }}
                        className="w-full px-3 py-2 rounded-xl border text-xs bg-transparent outline-none"
                        style={{ borderColor: "var(--border-strong)" }}
                      >
                        {SRI_LANKA_DISTRICTS.map((d) => (
                          <option key={d.name} value={d.name} className="text-black">
                            {d.name} District ({d.province})
                          </option>
                        ))}
                      </select>

                      <select
                        value={buyerCity}
                        onChange={(e) => setBuyerCity(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border text-xs bg-transparent outline-none"
                        style={{ borderColor: "var(--border-strong)" }}
                      >
                        {districtObj.cities.map((c) => (
                          <option key={c} value={c} className="text-black">
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        value={buyerAddress}
                        onChange={(e) => setBuyerAddress(e.target.value)}
                        placeholder="Street Address / Apartment"
                        className="w-full px-3 py-2 rounded-xl border text-xs bg-transparent outline-none"
                        style={{ borderColor: "var(--border)" }}
                      />
                      <input
                        value={buyerPhone}
                        onChange={(e) => setBuyerPhone(e.target.value)}
                        placeholder="+94 77 123 4567"
                        className="w-full px-3 py-2 rounded-xl border text-xs bg-transparent outline-none"
                        style={{ borderColor: "var(--border)" }}
                      />
                    </div>
                  </div>

                  {/* Transparent Price + Courier + PayPal Summary */}
                  <div
                    className="rounded-2xl border p-4 space-y-2 text-xs font-mono-num"
                    style={{
                      borderColor: "var(--border-strong)",
                      backgroundColor: "var(--bg-elevated)",
                    }}
                  >
                    <div className="flex justify-between">
                      <span style={{ color: "var(--ink-muted)" }}>Book Price</span>
                      <span>{formatLkr(breakdown.bookPriceLkr)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: "var(--ink-muted)" }}>
                        {breakdown.courierLabel}
                      </span>
                      <span>{formatLkr(breakdown.courierFeeLkr)}</span>
                    </div>
                    <div
                      className="pt-2 border-t flex justify-between items-baseline text-sm font-semibold"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <span>Total Payable</span>
                      <div className="text-right">
                        <div>{formatLkr(breakdown.totalBuyerPayLkr)}</div>
                        <div
                          className="text-[10px] font-normal"
                          style={{ color: "var(--ink-dim)" }}
                        >
                          PayPal Settlement: ${breakdown.totalBuyerPayUsd.toFixed(2)} USD
                        </div>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <p
                      className="text-xs px-3 py-2 rounded-xl border"
                      style={{ borderColor: "var(--border-strong)" }}
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={busy || book.status !== "active"}
                    onClick={handleStartPayPal}
                    className="w-full py-3.5 rounded-xl text-xs font-semibold tracking-wider uppercase flex items-center justify-center gap-2 transition-transform active:scale-[0.99] cursor-pointer"
                    style={{
                      backgroundColor: "var(--invert-bg)",
                      color: "var(--invert-ink)",
                    }}
                  >
                    <Package className="w-4 h-4" />
                    {book.status !== "active"
                      ? "Sold Out"
                      : busy
                        ? "Preparing PayPal..."
                        : `Buy Now with PayPal · ${formatLkr(breakdown.totalBuyerPayLkr)}`}
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
