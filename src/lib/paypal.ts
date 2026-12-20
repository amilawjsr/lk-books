const PAYPAL_ENV = process.env.PAYPAL_ENV === "live" ? "live" : "sandbox";
const PAYPAL_BASE_URL =
  PAYPAL_ENV === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

export function isPayPalLiveConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET
  );
}

async function getPayPalAccessToken(): Promise<string> {
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID!;
  const secret = process.env.PAYPAL_CLIENT_SECRET!;
  const auth = Buffer.from(`${clientId}:${secret}`).toString("base64");

  const res = await fetch(`${PAYPAL_BASE_URL}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) {
    throw new Error(`PayPal OAuth failed (${res.status})`);
  }

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

export async function createPayPalOrder(params: {
  amountUsd: number;
  bookTitle: string;
  referenceId: string;
}): Promise<{
  paypalOrderId: string;
  mode: "paypal_live" | "paypal_sandbox";
  approveUrl?: string;
}> {
  if (!isPayPalLiveConfigured()) {
    const id = `PP-SBX-${Date.now().toString(36).toUpperCase()}`;
    return {
      paypalOrderId: id,
      mode: "paypal_sandbox",
    };
  }

  const accessToken = await getPayPalAccessToken();
  const res = await fetch(`${PAYPAL_BASE_URL}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: params.referenceId,
          description: `LK Books — ${params.bookTitle}`,
          amount: {
            currency_code: "USD",
            value: params.amountUsd.toFixed(2),
          },
        },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`PayPal create order failed (${res.status})`);
  }

  const json = (await res.json()) as {
    id: string;
    links?: Array<{ rel: string; href: string }>;
  };

  return {
    paypalOrderId: json.id,
    mode: PAYPAL_ENV === "live" ? "paypal_live" : "paypal_sandbox",
    approveUrl: json.links?.find((l) => l.rel === "approve")?.href,
  };
}

export async function capturePayPalOrder(paypalOrderId: string): Promise<{
  captureId: string;
  status: "COMPLETED";
  mode: "paypal_live" | "paypal_sandbox";
}> {
  if (!isPayPalLiveConfigured() || paypalOrderId.startsWith("PP-SBX-")) {
    return {
      captureId: `CAP-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
      status: "COMPLETED",
      mode: "paypal_sandbox",
    };
  }

  const accessToken = await getPayPalAccessToken();
  const res = await fetch(
    `${PAYPAL_BASE_URL}/v2/checkout/orders/${paypalOrderId}/capture`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!res.ok) {
    throw new Error(`PayPal capture failed (${res.status})`);
  }

  const json = (await res.json()) as {
    purchase_units?: Array<{
      payments?: { captures?: Array<{ id: string }> };
    }>;
  };
  const captureId =
    json.purchase_units?.[0]?.payments?.captures?.[0]?.id ||
    `CAP-${Date.now().toString(36).toUpperCase()}`;

  return {
    captureId,
    status: "COMPLETED",
    mode: PAYPAL_ENV === "live" ? "paypal_live" : "paypal_sandbox",
  };
}
