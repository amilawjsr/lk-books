"use client";

import React from "react";
import { BadgeCheck, Heart, MapPin } from "lucide-react";
import { formatLkr } from "@/lib/sri-lanka";
import type { BookListing } from "@/lib/types";

interface BookCardProps {
  book: BookListing;
  isWishlisted: boolean;
  onToggleWishlist: (bookId: string) => void;
  onSelect: (book: BookListing) => void;
}

export function BookCard({
  book,
  isWishlisted,
  onToggleWishlist,
  onSelect,
}: BookCardProps) {
  return (
    <article
      onClick={() => onSelect(book)}
      className="group cursor-pointer flex flex-col rounded-2xl border p-3.5 transition-all hover:shadow-lg"
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border)",
      }}
    >
      {/* Monochrome Gallery Stage framing the Full-Color Book Cover */}
      <div
        className="relative aspect-[3/4] rounded-xl flex items-center justify-center p-5 mb-3.5 overflow-hidden"
        style={{ backgroundColor: "var(--bg-subtle)" }}
      >
        <div className="book-cover-frame w-[76%] aspect-[5/7] bg-zinc-900">
          <img
            src={book.coverImage}
            alt={book.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>

        {/* Monochrome Condition Badge */}
        <span
          className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-mono-num uppercase tracking-wider border backdrop-blur-md"
          style={{
            backgroundColor:
              book.condition === "New Arrival" ? "var(--invert-bg)" : "var(--surface)",
            color:
              book.condition === "New Arrival" ? "var(--invert-ink)" : "var(--ink)",
            borderColor: "var(--border)",
          }}
        >
          {book.condition}
        </span>

        {/* Wishlist Toggle */}
        <button
          type="button"
          aria-label="Save book"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(book.id);
          }}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full border flex items-center justify-center backdrop-blur-md transition-transform active:scale-90 cursor-pointer"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <Heart
            className="w-3.5 h-3.5"
            fill={isWishlisted ? "currentColor" : "none"}
          />
        </button>
      </div>

      {/* Metadata — Strictly Black & White Typography */}
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono-num uppercase tracking-wider mb-1">
          <span className="truncate" style={{ color: "var(--ink-dim)" }}>
            {book.category}
          </span>
          <span
            className="flex items-center gap-0.5 shrink-0"
            style={{ color: "var(--ink-dim)" }}
          >
            <MapPin className="w-2.5 h-2.5" />
            {book.district}
          </span>
        </div>

        <h3 className="font-serif-editorial text-xl leading-snug line-clamp-2 group-hover:underline decoration-1 underline-offset-4">
          {book.title}
        </h3>
        <p
          className="text-xs mt-0.5 truncate"
          style={{ color: "var(--ink-muted)" }}
        >
          {book.author}
        </p>

        <div
          className="mt-auto pt-3 mt-3 border-t flex items-end justify-between gap-2"
          style={{ borderColor: "var(--border)" }}
        >
          <div>
            <div className="font-mono-num text-sm font-semibold">
              {formatLkr(book.priceLkr)}
            </div>
            {book.originalPriceLkr && book.originalPriceLkr > book.priceLkr && (
              <div
                className="font-mono-num text-[10px] line-through"
                style={{ color: "var(--ink-dim)" }}
              >
                {formatLkr(book.originalPriceLkr)}
              </div>
            )}
          </div>

          <div
            className="flex items-center gap-1 text-[10px] max-w-[125px] truncate"
            style={{ color: "var(--ink-dim)" }}
          >
            {book.sellerVerified && <BadgeCheck className="w-3 h-3 shrink-0" />}
            <span className="truncate">{book.city}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
