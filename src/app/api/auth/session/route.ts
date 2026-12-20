import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  getCurrentUser,
  getOAuthProviderStatus,
  setSessionCookie,
} from "@/lib/auth";
import { readDb, writeDb } from "@/lib/store";
import type { AuthProvider, UserProfile } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  const db = readDb();
  return NextResponse.json({
    user,
    providers: getOAuthProviderStatus(),
    demoAccounts: db.users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      isSeller: u.isSeller,
      authProvider: u.authProvider,
      storeName: u.sellerProfile?.storeName,
    })),
  });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    action: "oauth_signin" | "demo_switch" | "update_profile" | "toggle_wishlist";
    provider?: AuthProvider;
    email?: string;
    name?: string;
    userId?: string;
    bookId?: string;
    sellerProfile?: UserProfile["sellerProfile"];
    buyerProfile?: UserProfile["buyerProfile"];
    enableSeller?: boolean;
  };

  const db = readDb();

  if (body.action === "demo_switch" && body.userId) {
    const existing = db.users.find((u) => u.id === body.userId);
    if (!existing) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }
    await setSessionCookie(existing.id);
    return NextResponse.json({ user: existing });
  }

  if (body.action === "oauth_signin") {
    const provider: AuthProvider = body.provider || "google";
    const email = (body.email || "").trim().toLowerCase();
    const name = (body.name || "").trim();

    if (!email || !name) {
      return NextResponse.json(
        { error: "Name and email are required to sign in." },
        { status: 400 }
      );
    }

    let user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      const initials = name
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

      user = {
        id: `usr-${Date.now().toString(36)}`,
        name,
        email,
        avatarInitials: initials || "LK",
        authProvider: provider,
        role: body.enableSeller ? "seller" : "buyer",
        isSeller: Boolean(body.enableSeller),
        sellerProfile: body.enableSeller
          ? {
              storeName: `${name.split(" ")[0]}'s Bookshop`,
              bio: "Independent book seller on LK Books Sri Lanka.",
              district: "Colombo",
              city: "Colombo 03 (Kollupitiya)",
              phone: "+94 77 000 0000",
              payoutMethod: "bank_lk",
              payoutAccount: "",
              verified: false,
              rating: 5.0,
              totalSales: 0,
            }
          : undefined,
        buyerProfile: {
          defaultDistrict: "Colombo",
          defaultCity: "Colombo 03 (Kollupitiya)",
          defaultAddress: "",
          phone: "",
          wishlistIds: [],
        },
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      writeDb(db);
    }

    await setSessionCookie(user.id);
    return NextResponse.json({ user });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const idx = db.users.findIndex((u) => u.id === currentUser.id);
  if (idx === -1) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (body.action === "toggle_wishlist" && body.bookId) {
    const bp = db.users[idx].buyerProfile || {
      defaultDistrict: "Colombo",
      defaultCity: "Colombo 03 (Kollupitiya)",
      defaultAddress: "",
      phone: "",
      wishlistIds: [],
    };
    const exists = bp.wishlistIds.includes(body.bookId);
    bp.wishlistIds = exists
      ? bp.wishlistIds.filter((id) => id !== body.bookId)
      : [...bp.wishlistIds, body.bookId];
    db.users[idx].buyerProfile = bp;
    writeDb(db);
    return NextResponse.json({ user: db.users[idx] });
  }

  if (body.action === "update_profile") {
    if (body.name) db.users[idx].name = body.name;
    if (body.enableSeller) {
      db.users[idx].isSeller = true;
      if (db.users[idx].role === "buyer") db.users[idx].role = "seller";
    }
    if (body.sellerProfile) {
      db.users[idx].isSeller = true;
      if (db.users[idx].role === "buyer") db.users[idx].role = "seller";
      db.users[idx].sellerProfile = {
        ...(db.users[idx].sellerProfile || {
          storeName: `${db.users[idx].name}'s Books`,
          bio: "",
          district: "Colombo",
          city: "Colombo 03 (Kollupitiya)",
          phone: "",
          payoutMethod: "bank_lk",
          payoutAccount: "",
          verified: false,
          rating: 5.0,
          totalSales: 0,
        }),
        ...body.sellerProfile,
      };
    }
    if (body.buyerProfile) {
      db.users[idx].buyerProfile = {
        ...(db.users[idx].buyerProfile || {
          defaultDistrict: "Colombo",
          defaultCity: "Colombo 03 (Kollupitiya)",
          defaultAddress: "",
          phone: "",
          wishlistIds: [],
        }),
        ...body.buyerProfile,
      };
    }
    writeDb(db);
    return NextResponse.json({ user: db.users[idx] });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

export async function DELETE() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
