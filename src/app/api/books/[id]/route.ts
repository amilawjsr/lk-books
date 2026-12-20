import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const idx = db.books.findIndex((b) => b.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Book not found" }, { status: 404 });
  }
  db.books[idx].views += 1;
  writeDb(db);
  const seller = db.users.find((u) => u.id === db.books[idx].sellerId);
  return NextResponse.json({
    book: db.books[idx],
    seller: seller
      ? {
          id: seller.id,
          name: seller.name,
          avatarInitials: seller.avatarInitials,
          sellerProfile: seller.sellerProfile,
        }
      : null,
    settings: db.settings,
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const db = readDb();
  const idx = db.books.findIndex((b) => b.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Book not found" }, { status: 404 });
  }

  const book = db.books[idx];
  if (user.role !== "admin" && book.sellerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as Partial<typeof book>;
  if (typeof body.featured === "boolean" && user.role === "admin") {
    book.featured = body.featured;
  }
  if (body.status && ["active", "sold", "archived"].includes(body.status)) {
    book.status = body.status;
  }
  if (typeof body.priceLkr === "number" && body.priceLkr >= 100) {
    book.priceLkr = Math.round(body.priceLkr);
  }

  db.books[idx] = book;
  writeDb(db);
  return NextResponse.json({ book });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const db = readDb();
  const book = db.books.find((b) => b.id === id);
  if (!book) {
    return NextResponse.json({ error: "Book not found" }, { status: 404 });
  }
  if (user.role !== "admin" && book.sellerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  db.books = db.books.filter((b) => b.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
