import { NextResponse } from "next/server";
import { z } from "zod";
import { paymentProvider } from "@/lib/payments";
import { finalizeOrderPayment } from "@/lib/orders";

const captureSchema = z.object({
  providerOrderId: z.string().min(1),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = captureSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const capture = await paymentProvider.captureOrder({ providerOrderId: parsed.data.providerOrderId });

    if (capture.status !== "COMPLETED") {
      return NextResponse.json({ error: "Payment not completed" }, { status: 402 });
    }

    const order = await finalizeOrderPayment({
      providerOrderId: capture.providerOrderId,
      providerTransactionId: capture.providerTransactionId,
      amountCents: capture.amountCents,
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ orderId: order.id, status: order.status });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Capture failed" },
      { status: 400 },
    );
  }
}
