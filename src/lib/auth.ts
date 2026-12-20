import crypto from "crypto";
import { cookies } from "next/headers";
import { readDb } from "./store";
import type { AuthProvider, UserProfile } from "./types";

const SESSION_COOKIE = "lk_books_session";
const SECRET = process.env.SESSION_SECRET || "lk-books-editorial-monochrome-secret-2026";

function sign(payload: string): string {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}

export function encodeSessionToken(userId: string): string {
  const sig = sign(userId);
  return `${userId}.${sig}`;
}

export function decodeSessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const idx = token.lastIndexOf(".");
  if (idx === -1) return null;
  const userId = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  if (sign(userId) !== sig) return null;
  return userId;
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const userId = decodeSessionToken(token);
  if (!userId) return null;
  const db = readDb();
  return db.users.find((u) => u.id === userId) || null;
}

export async function setSessionCookie(userId: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, encodeSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export function getOAuthProviderStatus(): Record<AuthProvider, { configured: boolean; label: string }> {
  return {
    google: {
      configured: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      label: "Google",
    },
    apple: {
      configured: Boolean(process.env.APPLE_CLIENT_ID && process.env.APPLE_PRIVATE_KEY),
      label: "Apple",
    },
    outlook: {
      configured: Boolean(process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET),
      label: "Microsoft Outlook",
    },
  };
}
