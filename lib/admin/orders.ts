import "server-only";
import { db } from "@/lib/db/client";
import { orders, orderItems } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";

export async function listOrdersForAdmin() {
  return db.select().from(orders).orderBy(desc(orders.createdAt));
}

export async function getOrderForAdmin(id: number) {
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
  return { order, items };
}
