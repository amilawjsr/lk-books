import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/store";
import type { AuthProvider, UserProfile } from "@/lib/types";

function upsertOAuthUser(params: {
  provider: AuthProvider;
  email: string;
  name: string;
  avatarUrl?: string;
  enableSeller: boolean;
}): UserProfile {
  const db = readDb();
  const normalizedEmail = params.email.trim().toLowerCase();
  let user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (user) {
    if (params.avatarUrl) user.avatarUrl = params.avatarUrl;
    if (params.name) user.name = params.name;
    if (params.enableSeller && !user.isSeller) {
      user.isSeller = true;
      if (user.role === "buyer") user.role = "seller";
      if (!user.sellerProfile) {
        user.sellerProfile = {
          storeName: `${user.name.split(" ")[0]}'s Bookshop`,
          bio: "Verified seller on LK Books Sri Lanka.",
          district: "Colombo",
          city: "Colombo 03 (Kollupitiya)",
          phone: "",
          payoutMethod: "bank_lk",
          payoutAccount: "",
          verified: false,
          rating: 5.0,
          totalSales: 0,
        };
      }
    }
    writeDb(db);
    return user;
  }

  const initials =
    params.name
      .split(/\s+/)
      .map((p) => p[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "LK";

  user = {
    id: `usr-${Date.now().toString(36)}`,
    name: params.name,
    email: normalizedEmail,
    avatarInitials: initials,
    avatarUrl: params.avatarUrl,
    authProvider: params.provider,
    role: params.enableSeller ? "seller" : "buyer",
    isSeller: params.enableSeller,
    sellerProfile: params.enableSeller
      ? {
          storeName: `${params.name.split(" ")[0]}'s Bookshop`,
          bio: "Independent book seller on LK Books Sri Lanka.",
          district: "Colombo",
          city: "Colombo 03 (Kollupitiya)",
          phone: "",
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
  return user;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const url = new URL(request.url);
  const origin = process.env.NEXT_PUBLIC_APP_URL || url.origin;
  const code = url.searchParams.get("code");
  const stateParam = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  if (oauthError || !code || !stateParam) {
    return NextResponse.redirect(`${origin}/?auth_error=${encodeURIComponent(oauthError || "missing_code")}`);
  }

  let parsedState: { nonce: string; seller: string; next: string };
  try {
    parsedState = JSON.parse(Buffer.from(stateParam, "base64url").toString("utf-8"));
  } catch {
    return NextResponse.redirect(`${origin}/?auth_error=invalid_state`);
  }

  const cookieStore = await cookies();
  const expectedNonce = cookieStore.get("lk_oauth_state")?.value;
  if (!expectedNonce || expectedNonce !== parsedState.nonce) {
    return NextResponse.redirect(`${origin}/?auth_error=state_mismatch`);
  }

  if (provider === "google") {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID || "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
        redirect_uri: `${origin}/api/auth/oauth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) {
      return NextResponse.redirect(`${origin}/?auth_error=google_token_failed`);
    }
    const tokens = (await tokenRes.json()) as { access_token: string };
    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!profileRes.ok) {
      return NextResponse.redirect(`${origin}/?auth_error=google_profile_failed`);
    }
    const profile = (await profileRes.json()) as {
      email: string;
      name?: string;
      picture?: string;
    };
    const user = upsertOAuthUser({
      provider: "google",
      email: profile.email,
      name: profile.name || profile.email.split("@")[0],
      avatarUrl: profile.picture,
      enableSeller: parsedState.seller === "1",
    });
    await setSessionCookie(user.id);
    const res = NextResponse.redirect(`${origin}${parsedState.next || "/"}`);
    res.cookies.delete("lk_oauth_state");
    return res;
  }

  if (provider === "outlook") {
    const tenant = process.env.MICROSOFT_TENANT_ID || "common";
    const tokenRes = await fetch(
      `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: process.env.MICROSOFT_CLIENT_ID || "",
          client_secret: process.env.MICROSOFT_CLIENT_SECRET || "",
          redirect_uri: `${origin}/api/auth/oauth/outlook/callback`,
          grant_type: "authorization_code",
        }),
      }
    );
    if (!tokenRes.ok) {
      return NextResponse.redirect(`${origin}/?auth_error=outlook_token_failed`);
    }
    const tokens = (await tokenRes.json()) as { access_token: string };
    const meRes = await fetch("https://graph.microsoft.com/v1.0/me", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const me = (await meRes.json()) as {
      mail?: string;
      userPrincipalName?: string;
      displayName?: string;
    };
    const email = me.mail || me.userPrincipalName;
    if (!email) {
      return NextResponse.redirect(`${origin}/?auth_error=outlook_email_missing`);
    }
    const user = upsertOAuthUser({
      provider: "outlook",
      email,
      name: me.displayName || email.split("@")[0],
      enableSeller: parsedState.seller === "1",
    });
    await setSessionCookie(user.id);
    const res = NextResponse.redirect(`${origin}${parsedState.next || "/"}`);
    res.cookies.delete("lk_oauth_state");
    return res;
  }

  return NextResponse.redirect(`${origin}/?auth_error=unsupported_provider`);
}
