import { NextResponse } from "next/server";
import { z } from "zod";
import { createPendingOrder, recordProviderOrder } from "@/lib/orders";
import { paymentProvider } from "@/lib/payments";

const shippingSchema = z.object({
  email: z.string().email(),
  phone: z.string().max(30).optional(),
  address: z.object({
    name: z.string().min(1).max(200),
    line1: z.string().min(1).max(200),
    line2: z.string().max(200).optional(),
    city: z.string().min(1).max(100),
    state: z.string().min(1).max(100),
    postalCode: z.string().min(1).max(20),
    country: z.string().min(2).max(2),
  }),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = shippingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid shipping details" }, { status: 400 });
  }

  try {
    const { order } = await createPendingOrder(parsed.data);
    const { providerOrderId } = await paymentProvider.createOrder({
      orderId: order.id,
      amountCents: order.totalCents,
      currency: order.currency,
    });
    await recordProviderOrder(order.id, providerOrderId, order.totalCents);

    return NextResponse.json({ orderId: order.id, providerOrderId });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Checkout failed" },
      { status: 400 },
    );
  }
}
