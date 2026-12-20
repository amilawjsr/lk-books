import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/store";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope") || "buyer";
  const db = readDb();

  if (scope === "admin") {
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    return NextResponse.json({ orders: db.orders });
  }

  if (scope === "seller") {
    return NextResponse.json({
      orders: db.orders.filter((o) => o.sellerId === user.id),
    });
  }

  return NextResponse.json({
    orders: db.orders.filter((o) => o.buyerId === user.id),
  });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    orderId: string;
    fulfillmentStatus?: "processing" | "dispatched" | "delivered";
    settlePayout?: boolean;
    payoutReference?: string;
  };

  const db = readDb();
  const idx = db.orders.findIndex((o) => o.id === body.orderId);
  if (idx === -1) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const order = db.orders[idx];
  const isAdmin = user.role === "admin";
  const isSeller = order.sellerId === user.id;

  if (!isAdmin && !isSeller) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (body.fulfillmentStatus) {
    order.fulfillmentStatus = body.fulfillmentStatus;
  }

  if (body.settlePayout) {
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Only platform admins can settle seller payouts." },
        { status: 403 }
      );
    }
    order.payoutStatus = "settled";
    order.payoutReference =
      body.payoutReference?.trim() ||
      `LK-PAYOUT-${Math.floor(10000 + Math.random() * 89999)}`;
    order.payoutSettledAt = new Date().toISOString();
  }

  db.orders[idx] = order;
  writeDb(db);
  return NextResponse.json({ order });
}
