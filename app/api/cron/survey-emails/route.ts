import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { orders } from "@/lib/db/schema";
import { and, eq, isNull, lte } from "drizzle-orm";
import { sendSurveyEmail } from "@/lib/email/send";

/**
 * Vercel Cron target (see vercel.json), daily. Sweeps orders paid 7+ days
 * ago that haven't had a survey sent, and sends one row at a time —
 * survey_sent_at is set immediately per row (not batched at the end) so a
 * mid-run failure can never cause a duplicate send.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const dueOrders = await db
    .select()
    .from(orders)
    .where(
      and(
        eq(orders.status, "paid"),
        lte(orders.paidAt, sevenDaysAgo),
        isNull(orders.surveySentAt),
      ),
    )
    .limit(100);

  let sent = 0;
  for (const order of dueOrders) {
    const address = order.shippingAddress as { name?: string } | null;
    try {
      await sendSurveyEmail(order.email, {
        customerName: address?.name ?? "there",
        orderNumber: order.orderNumber,
        surveyUrl: `${process.env.NEXT_PUBLIC_APP_URL}/feedback/${order.id}`,
      });
      await db
        .update(orders)
        .set({ surveySentAt: new Date() })
        .where(and(eq(orders.id, order.id), isNull(orders.surveySentAt)));
      sent += 1;
    } catch {
      // Leave survey_sent_at null so this order is retried on the next sweep.
    }
  }

  return NextResponse.json({ checked: dueOrders.length, sent });
}
