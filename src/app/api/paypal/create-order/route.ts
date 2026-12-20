import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createPayPalOrder } from "@/lib/paypal";
import { calculateOrderBreakdown } from "@/lib/sri-lanka";
import { readDb } from "@/lib/store";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in before checking out with PayPal." },
      { status: 401 }
    );
  }

  const body = (await request.json()) as {
    bookId: string;
    buyerDistrict: string;
    buyerCity: string;
  };

  const db = readDb();
  const book = db.books.find((b) => b.id === body.bookId && b.status === "active");
  if (!book) {
    return NextResponse.json(
      { error: "This book is no longer available." },
      { status: 404 }
    );
  }

  const breakdown = calculateOrderBreakdown(
    book.priceLkr,
    book.district,
    body.buyerDistrict || book.district,
    db.settings.commissionRate,
    db.settings.usdToLkrRate,
    db.settings.courierRates
  );

  const paypal = await createPayPalOrder({
    amountUsd: breakdown.totalBuyerPayUsd,
    bookTitle: book.title,
    referenceId: `${book.id}-${user.id}`,
  });

  return NextResponse.json({
    paypalOrderId: paypal.paypalOrderId,
    mode: paypal.mode,
    approveUrl: paypal.approveUrl,
    merchantEmail: db.settings.paypalMerchantEmail,
    breakdown,
  });
}
