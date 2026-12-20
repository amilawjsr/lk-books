import crypto from "crypto";
import { NextResponse } from "next/server";
import type { AuthProvider } from "@/lib/types";

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const url = new URL(request.url);
  const origin = process.env.NEXT_PUBLIC_APP_URL || url.origin;
  const enableSeller = url.searchParams.get("seller") === "1" ? "1" : "0";
  const nextPath = url.searchParams.get("next") || (enableSeller === "1" ? "/sell" : "/");

  const stateNonce = crypto.randomBytes(16).toString("hex");
  const statePayload = Buffer.from(
    JSON.stringify({ nonce: stateNonce, seller: enableSeller, next: nextPath })
  ).toString("base64url");

  let authUrl: string | null = null;

  if (provider === "google") {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return NextResponse.redirect(`${origin}/?auth_error=google_not_configured`);
    }
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: `${origin}/api/auth/oauth/google/callback`,
      response_type: "code",
      scope: "openid email profile",
      access_type: "online",
      prompt: "select_account",
      state: statePayload,
    });
    authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  } else if (provider === "outlook") {
    const clientId = process.env.MICROSOFT_CLIENT_ID;
    const tenant = process.env.MICROSOFT_TENANT_ID || "common";
    if (!clientId) {
      return NextResponse.redirect(`${origin}/?auth_error=outlook_not_configured`);
    }
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: `${origin}/api/auth/oauth/outlook/callback`,
      response_type: "code",
      scope: "openid email profile User.Read",
      response_mode: "query",
      state: statePayload,
    });
    authUrl = `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/authorize?${params.toString()}`;
  } else if (provider === "apple") {
    const clientId = process.env.APPLE_CLIENT_ID;
    if (!clientId) {
      return NextResponse.redirect(`${origin}/?auth_error=apple_not_configured`);
    }
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: `${origin}/api/auth/oauth/apple/callback`,
      response_type: "code",
      scope: "name email",
      response_mode: "form_post",
      state: statePayload,
    });
    authUrl = `https://appleid.apple.com/auth/authorize?${params.toString()}`;
  } else {
    return NextResponse.json(
      { error: `Unsupported OAuth provider: ${provider as AuthProvider}` },
      { status: 400 }
    );
  }

  const res = NextResponse.redirect(authUrl);
  res.cookies.set("lk_oauth_state", stateNonce, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
    secure: origin.startsWith("https://"),
  });
  return res;
}
