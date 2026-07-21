import "server-only";
import { db } from "@/lib/db/client";
import { customers, orders } from "@/lib/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export async function listCustomersForAdmin() {
  return db
    .select({
      id: customers.id,
      email: customers.email,
      firstName: customers.firstName,
      lastName: customers.lastName,
      phone: customers.phone,
      orderCount: sql<number>`count(${orders.id})`,
      totalSpentCents: sql<number>`coalesce(sum(${orders.totalCents}) filter (where ${orders.status} in ('paid', 'fulfilled')), 0)`,
    })
    .from(customers)
    .leftJoin(orders, eq(orders.customerId, customers.id))
    .groupBy(customers.id)
    .orderBy(desc(customers.createdAt));
}
