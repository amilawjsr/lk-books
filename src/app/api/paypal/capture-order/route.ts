import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { capturePayPalOrder } from "@/lib/paypal";
import { calculateOrderBreakdown } from "@/lib/sri-lanka";
import { readDb, writeDb } from "@/lib/store";
import type { OrderRecord } from "@/lib/types";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    paypalOrderId: string;
    bookId: string;
    buyerDistrict: string;
    buyerCity: string;
    buyerAddress: string;
    buyerPhone: string;
  };

  const db = readDb();
  const bookIdx = db.books.findIndex((b) => b.id === body.bookId && b.status === "active");
  if (bookIdx === -1) {
    return NextResponse.json(
      { error: "This book has already been sold or removed." },
      { status: 409 }
    );
  }

  const book = db.books[bookIdx];
  const breakdown = calculateOrderBreakdown(
    book.priceLkr,
    book.district,
    body.buyerDistrict || book.district,
    db.settings.commissionRate,
    db.settings.usdToLkrRate,
    db.settings.courierRates
  );

  const capture = await capturePayPalOrder(body.paypalOrderId);

  const order: OrderRecord = {
    id: `ORD-LK-${Math.floor(1000 + Math.random() * 9000)}`,
    bookId: book.id,
    bookTitle: book.title,
    bookAuthor: book.author,
    bookCover: book.coverImage,
    buyerId: user.id,
    buyerName: user.name,
    buyerEmail: user.email,
    buyerDistrict: body.buyerDistrict,
    buyerCity: body.buyerCity,
    buyerAddress: body.buyerAddress,
    buyerPhone: body.buyerPhone,
    sellerId: book.sellerId,
    sellerName: book.sellerName,
    sellerStoreName: book.sellerStoreName,
    sellerDistrict: book.district,
    sellerCity: book.city,
    bookPriceLkr: breakdown.bookPriceLkr,
    courierFeeLkr: breakdown.courierFeeLkr,
    courierLabel: breakdown.courierLabel,
    totalBuyerPayLkr: breakdown.totalBuyerPayLkr,
    totalBuyerPayUsd: breakdown.totalBuyerPayUsd,
    platformCommissionLkr: breakdown.platformCommissionLkr,
    sellerNetPayoutLkr: breakdown.sellerNetPayoutLkr,
    paypalOrderId: body.paypalOrderId,
    paypalCaptureId: capture.captureId,
    paymentMode: capture.mode,
    paymentStatus: "paid",
    fulfillmentStatus: "processing",
    payoutStatus: "pending_payout",
    createdAt: new Date().toISOString(),
  };

  db.books[bookIdx].status = "sold";
  const sellerIdx = db.users.findIndex((u) => u.id === book.sellerId);
  if (sellerIdx !== -1 && db.users[sellerIdx].sellerProfile) {
    db.users[sellerIdx].sellerProfile!.totalSales += 1;
  }

  db.orders.unshift(order);
  writeDb(db);

  return NextResponse.json({ order }, { status: 201 });
}
