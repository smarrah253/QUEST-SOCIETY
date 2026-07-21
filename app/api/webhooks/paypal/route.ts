import { NextResponse } from "next/server";
import { paymentProvider } from "@/lib/payments";
import { finalizeOrderPayment } from "@/lib/orders";

/**
 * Authoritative payment confirmation path — verifies the signature via
 * PayPal's API before trusting anything in the payload, then runs the same
 * idempotent finalize step the synchronous capture route uses, so a
 * duplicate/replayed delivery is a safe no-op.
 */
export async function POST(request: Request) {
  const rawBody = await request.text();

  const event = await paymentProvider.verifyWebhookSignature(request.headers, rawBody);
  if (!event) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  if (event.eventType === "PAYMENT.CAPTURE.COMPLETED") {
    await finalizeOrderPayment({
      providerOrderId: event.providerOrderId,
      providerTransactionId: event.providerTransactionId,
      amountCents: event.amountCents,
      rawPayload: event.raw,
    });
  }

  return NextResponse.json({ received: true });
}
