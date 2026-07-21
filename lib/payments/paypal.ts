import type {
  PaymentProvider,
  CreateOrderInput,
  CreateOrderResult,
  CaptureOrderInput,
  CaptureOrderResult,
  VerifiedWebhookEvent,
} from "./types";

const PAYPAL_API_BASE =
  process.env.PAYPAL_API_BASE ?? "https://api-m.sandbox.paypal.com";

async function getAccessToken(): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("PayPal credentials are not configured");
  }

  const res = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to get PayPal access token: ${res.status}`);
  }

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

function centsToAmount(cents: number): string {
  return (cents / 100).toFixed(2);
}

export const paypalProvider: PaymentProvider = {
  async createOrder({ orderId, amountCents, currency }: CreateOrderInput): Promise<CreateOrderResult> {
    const accessToken = await getAccessToken();

    const res = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: String(orderId),
            amount: {
              currency_code: currency,
              value: centsToAmount(amountCents),
            },
          },
        ],
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`Failed to create PayPal order: ${res.status} ${await res.text()}`);
    }

    const data = (await res.json()) as { id: string };
    return { providerOrderId: data.id };
  },

  async captureOrder({ providerOrderId }: CaptureOrderInput): Promise<CaptureOrderResult> {
    const accessToken = await getAccessToken();

    const res = await fetch(
      `${PAYPAL_API_BASE}/v2/checkout/orders/${providerOrderId}/capture`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      },
    );

    if (!res.ok) {
      throw new Error(`Failed to capture PayPal order: ${res.status} ${await res.text()}`);
    }

    const data = await res.json();
    const capture = data.purchase_units?.[0]?.payments?.captures?.[0];

    return {
      providerOrderId: data.id,
      providerTransactionId: capture?.id ?? data.id,
      status: capture?.status === "COMPLETED" ? "COMPLETED" : "PENDING",
      amountCents: Math.round(parseFloat(capture?.amount?.value ?? "0") * 100),
    };
  },

  /**
   * The webhook handler is the authoritative source of truth for order state
   * (see app/api/webhooks/paypal/route.ts) — this verifies the signature via
   * PayPal's verify-webhook-signature API before any state transition happens.
   */
  async verifyWebhookSignature(headers: Headers, rawBody: string): Promise<VerifiedWebhookEvent | null> {
    const webhookId = process.env.PAYPAL_WEBHOOK_ID;
    if (!webhookId) {
      throw new Error("PAYPAL_WEBHOOK_ID is not configured");
    }

    const accessToken = await getAccessToken();
    const event = JSON.parse(rawBody);

    const res = await fetch(
      `${PAYPAL_API_BASE}/v1/notifications/verify-webhook-signature`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          auth_algo: headers.get("paypal-auth-algo"),
          cert_url: headers.get("paypal-cert-url"),
          transmission_id: headers.get("paypal-transmission-id"),
          transmission_sig: headers.get("paypal-transmission-sig"),
          transmission_time: headers.get("paypal-transmission-time"),
          webhook_id: webhookId,
          webhook_event: event,
        }),
        cache: "no-store",
      },
    );

    if (!res.ok) return null;

    const verification = (await res.json()) as { verification_status: string };
    if (verification.verification_status !== "SUCCESS") return null;

    const resource = event.resource ?? {};
    const amountValue = resource.amount?.value ?? resource.seller_receivable_breakdown?.gross_amount?.value ?? "0";

    return {
      eventType: event.event_type,
      providerOrderId: resource.supplementary_data?.related_ids?.order_id ?? resource.id,
      providerTransactionId: resource.id,
      amountCents: Math.round(parseFloat(amountValue) * 100),
      status: event.event_type === "PAYMENT.CAPTURE.COMPLETED" ? "COMPLETED" : "PENDING",
      raw: event,
    };
  },
};
