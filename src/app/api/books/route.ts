import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/store";
import type { BookCondition, BookListing } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const district = searchParams.get("district") || "";
  const city = searchParams.get("city") || "";
  const category = searchParams.get("category") || "";
  const condition = searchParams.get("condition") || "";
  const sellerId = searchParams.get("sellerId") || "";
  const sort = searchParams.get("sort") || "newest";
  const includeAll = searchParams.get("includeAll") === "true";

  const db = readDb();
  let books = db.books.filter((b) => (includeAll ? true : b.status === "active"));

  if (q) {
    books = books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.district.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.sellerStoreName.toLowerCase().includes(q)
    );
  }
  if (district && district !== "All Sri Lanka") {
    books = books.filter((b) => b.district === district);
  }
  if (city && city !== "All Cities") {
    books = books.filter((b) => b.city === city);
  }
  if (category && category !== "All Categories") {
    books = books.filter((b) => b.category === category);
  }
  if (condition && condition !== "All") {
    if (condition === "Old Books") {
      books = books.filter((b) => b.condition !== "New Arrival");
    } else {
      books = books.filter((b) => b.condition === condition);
    }
  }
  if (sellerId) {
    books = books.filter((b) => b.sellerId === sellerId);
  }

  switch (sort) {
    case "price_asc":
      books.sort((a, b) => a.priceLkr - b.priceLkr);
      break;
    case "price_desc":
      books.sort((a, b) => b.priceLkr - a.priceLkr);
      break;
    case "popular":
      books.sort((a, b) => b.views - a.views);
      break;
    case "newest":
    default:
      books.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
  }

  return NextResponse.json({ books, settings: db.settings });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in with Google, Apple, or Outlook to list a book." },
      { status: 401 }
    );
  }

  const body = (await request.json()) as {
    title: string;
    author: string;
    isbn?: string;
    category: string;
    condition: BookCondition;
    language?: "English" | "Sinhala" | "Tamil" | "Bilingual";
    priceLkr: number;
    originalPriceLkr?: number;
    district: string;
    city: string;
    description: string;
    coverImage?: string;
    pages?: number;
    publishedYear?: number;
  };

  if (!body.title?.trim() || !body.author?.trim() || !body.priceLkr || !body.district || !body.city) {
    return NextResponse.json(
      { error: "Title, author, price (LKR), district, and city are required." },
      { status: 400 }
    );
  }

  const db = readDb();
  const userIdx = db.users.findIndex((u) => u.id === user.id);
  if (userIdx !== -1 && !db.users[userIdx].isSeller) {
    db.users[userIdx].isSeller = true;
    if (db.users[userIdx].role === "buyer") db.users[userIdx].role = "seller";
    if (!db.users[userIdx].sellerProfile) {
      db.users[userIdx].sellerProfile = {
        storeName: `${user.name.split(" ")[0]}'s Bookshop`,
        bio: `Verified reader & seller in ${body.city}, ${body.district}.`,
        district: body.district,
        city: body.city,
        phone: user.buyerProfile?.phone || "+94 77 000 0000",
        payoutMethod: "bank_lk",
        payoutAccount: "Pending Bank Setup",
        verified: false,
        rating: 5.0,
        totalSales: 0,
      };
    }
  }

  const sellerRecord = userIdx !== -1 ? db.users[userIdx] : user;

  const newBook: BookListing = {
    id: `bk-${Date.now().toString(36)}`,
    title: body.title.trim(),
    author: body.author.trim(),
    isbn: body.isbn?.trim() || undefined,
    category: body.category || "Fiction & Novels",
    condition: body.condition || "Pre-Loved",
    language: body.language || "English",
    priceLkr: Math.max(100, Math.round(Number(body.priceLkr))),
    originalPriceLkr: body.originalPriceLkr ? Math.round(Number(body.originalPriceLkr)) : undefined,
    district: body.district,
    city: body.city,
    description:
      body.description?.trim() ||
      `Listed from ${body.city}, ${body.district}. Dispatched islandwide with LK Books courier protection.`,
    coverImage: body.coverImage || "/covers/seven-moons.svg",
    pages: body.pages ? Number(body.pages) : undefined,
    publishedYear: body.publishedYear ? Number(body.publishedYear) : undefined,
    sellerId: sellerRecord.id,
    sellerName: sellerRecord.name,
    sellerStoreName: sellerRecord.sellerProfile?.storeName || `${sellerRecord.name}'s Shelf`,
    sellerVerified: Boolean(sellerRecord.sellerProfile?.verified),
    status: "active",
    featured: body.condition === "New Arrival",
    views: 1,
    createdAt: new Date().toISOString(),
  };

  db.books.unshift(newBook);
  writeDb(db);

  return NextResponse.json({ book: newBook }, { status: 201 });
}
