import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/store";
import type { PlatformSettings } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const db = readDb();
  const gmvLkr = db.orders.reduce((sum, o) => sum + o.totalBuyerPayLkr, 0);
  const bookVolumeLkr = db.orders.reduce((sum, o) => sum + o.bookPriceLkr, 0);
  const platformRevenueLkr = db.orders.reduce(
    (sum, o) => sum + o.platformCommissionLkr,
    0
  );
  const courierPoolLkr = db.orders.reduce((sum, o) => sum + o.courierFeeLkr, 0);
  const pendingPayoutsLkr = db.orders
    .filter((o) => o.payoutStatus === "pending_payout")
    .reduce((sum, o) => sum + o.sellerNetPayoutLkr, 0);
  const settledPayoutsLkr = db.orders
    .filter((o) => o.payoutStatus === "settled")
    .reduce((sum, o) => sum + o.sellerNetPayoutLkr, 0);

  return NextResponse.json({
    metrics: {
      gmvLkr,
      bookVolumeLkr,
      platformRevenueLkr,
      courierPoolLkr,
      pendingPayoutsLkr,
      settledPayoutsLkr,
      activeBooks: db.books.filter((b) => b.status === "active").length,
      soldBooks: db.books.filter((b) => b.status === "sold").length,
      totalUsers: db.users.length,
      totalSellers: db.users.filter((u) => u.isSeller).length,
      totalOrders: db.orders.length,
    },
    users: db.users,
    books: db.books,
    orders: db.orders,
    settings: db.settings,
  });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = (await request.json()) as {
    action: "update_settings" | "verify_seller";
    settings?: Partial<PlatformSettings>;
    targetUserId?: string;
    verified?: boolean;
  };

  const db = readDb();

  if (body.action === "update_settings" && body.settings) {
    db.settings = {
      ...db.settings,
      ...body.settings,
      courierRates: {
        ...db.settings.courierRates,
        ...(body.settings.courierRates || {}),
      },
    };
    writeDb(db);
    return NextResponse.json({ settings: db.settings });
  }

  if (body.action === "verify_seller" && body.targetUserId) {
    const idx = db.users.findIndex((u) => u.id === body.targetUserId);
    if (idx !== -1 && db.users[idx].sellerProfile) {
      db.users[idx].sellerProfile!.verified = Boolean(body.verified);
      db.books = db.books.map((b) =>
        b.sellerId === body.targetUserId
          ? { ...b, sellerVerified: Boolean(body.verified) }
          : b
      );
      writeDb(db);
      return NextResponse.json({ user: db.users[idx] });
    }
  }

  return NextResponse.json({ error: "Invalid admin action" }, { status: 400 });
}
