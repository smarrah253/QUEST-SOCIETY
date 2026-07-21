"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db/client";
import { orders } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/require-admin";

export async function markOrderFulfilledAction(orderId: number) {
  await requireAdmin();
  await db.update(orders).set({ status: "fulfilled", updatedAt: new Date() }).where(eq(orders.id, orderId));
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
}
