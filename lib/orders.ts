import "server-only";
import { db } from "@/lib/db/client";
import {
  orders,
  orderItems,
  payments,
  customers,
  productVariants,
} from "@/lib/db/schema";
import { getCart } from "@/lib/cart/server";
import { eq, sql, and } from "drizzle-orm";
import { sendOrderConfirmationEmail } from "@/lib/email/send";

export interface ShippingInfo {
  email: string;
  phone?: string;
  address: {
    name: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
}

function generateOrderNumber() {
  return `QS-${Date.now().toString(36).toUpperCase()}`;
}

/**
 * Re-reads cart contents and current variant prices/stock from the DB
 * (never trusts anything the client sent) and creates a pending order +
 * snapshotted order_items. Throws if the cart is empty or a line item is
 * out of stock.
 */
export async function createPendingOrder(shipping: ShippingInfo) {
  const { items } = await getCart();
  if (items.length === 0) {
    throw new Error("Cart is empty");
  }

  for (const item of items) {
    if (item.inventoryQuantity < item.quantity) {
      throw new Error(`${item.productName} (${item.size}/${item.color}) is out of stock`);
    }
  }

  const subtotalCents = items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
  const shippingCents = 0;
  const taxCents = 0;
  const totalCents = subtotalCents + shippingCents + taxCents;

  const [order] = await db
    .insert(orders)
    .values({
      orderNumber: generateOrderNumber(),
      email: shipping.email,
      phone: shipping.phone,
      shippingAddress: shipping.address,
      subtotalCents,
      shippingCents,
      taxCents,
      totalCents,
      currency: "USD",
      status: "pending",
      paymentProvider: "paypal",
    })
    .returning();

  await db.insert(orderItems).values(
    items.map((item) => ({
      orderId: order.id,
      variantId: item.variantId,
      productNameSnapshot: item.productName,
      variantLabelSnapshot: `${item.size} / ${item.color}`,
      skuSnapshot: item.sku,
      unitPriceCents: item.priceCents,
      quantity: item.quantity,
      subtotalCents: item.priceCents * item.quantity,
    })),
  );

  return { order };
}

export async function recordProviderOrder(orderId: number, providerOrderId: string, amountCents: number) {
  await db.insert(payments).values({
    orderId,
    provider: "paypal",
    providerOrderId,
    status: "created",
    amountCents,
  });
}

interface FinalizePaymentInput {
  providerOrderId: string;
  providerTransactionId: string;
  amountCents: number;
  rawPayload?: unknown;
}

/**
 * The single idempotent state transition for a successful payment. Called
 * from both the synchronous capture route (for immediate UX) and the PayPal
 * webhook (the authoritative backstop) — guarded by payments.status so a
 * duplicate call from either path is a safe no-op.
 */
export async function finalizeOrderPayment({
  providerOrderId,
  providerTransactionId,
  amountCents,
  rawPayload,
}: FinalizePaymentInput) {
  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.providerOrderId, providerOrderId))
    .limit(1);

  if (!payment) return null;
  if (payment.status === "captured") {
    const [existingOrder] = await db.select().from(orders).where(eq(orders.id, payment.orderId)).limit(1);
    return existingOrder ?? null;
  }

  const [order] = await db.select().from(orders).where(eq(orders.id, payment.orderId)).limit(1);
  if (!order) return null;

  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));

  return db.transaction(async (tx) => {
    const updated = await tx
      .update(payments)
      .set({
        status: "captured",
        providerTransactionId,
        amountCents,
        rawPayload,
        updatedAt: new Date(),
      })
      .where(and(eq(payments.id, payment.id), eq(payments.status, "created")))
      .returning();

    // Another concurrent call already captured it — bail out without double-processing.
    if (updated.length === 0) {
      const [current] = await tx.select().from(orders).where(eq(orders.id, order.id)).limit(1);
      return current ?? null;
    }

    for (const item of items) {
      await tx
        .update(productVariants)
        .set({ inventoryQuantity: sql`${productVariants.inventoryQuantity} - ${item.quantity}` })
        .where(
          and(
            eq(productVariants.id, item.variantId),
            sql`${productVariants.inventoryQuantity} >= ${item.quantity}`,
          ),
        );
    }

    const [customer] = await tx
      .insert(customers)
      .values({ email: order.email, phone: order.phone })
      .onConflictDoUpdate({
        target: customers.email,
        set: { phone: order.phone },
      })
      .returning();

    const [finalOrder] = await tx
      .update(orders)
      .set({ status: "paid", paidAt: new Date(), customerId: customer.id, updatedAt: new Date() })
      .where(eq(orders.id, order.id))
      .returning();

    return finalOrder;
  }).then(async (finalOrder) => {
    if (finalOrder?.status === "paid") {
      const shippingAddress = finalOrder.shippingAddress as ShippingInfo["address"];
      await sendOrderConfirmationEmail(finalOrder.email, {
        orderNumber: finalOrder.orderNumber,
        customerName: shippingAddress?.name ?? "there",
        items: items.map((i) => ({
          name: i.productNameSnapshot,
          variantLabel: i.variantLabelSnapshot,
          quantity: i.quantity,
          unitPriceCents: i.unitPriceCents,
        })),
        totalCents: finalOrder.totalCents,
        currency: finalOrder.currency,
      }).catch(() => {
        // Email failures shouldn't fail the payment finalization — the order is already paid.
      });
    }
    return finalOrder;
  });
}

export async function getOrderById(id: number) {
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
  return { order, items };
}
