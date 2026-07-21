import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { customers, orders } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { auth } from "@/auth";

function csvEscape(value: string) {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select({
      email: customers.email,
      firstName: customers.firstName,
      lastName: customers.lastName,
      phone: customers.phone,
      marketingOptIn: customers.marketingOptIn,
      orderCount: sql<number>`count(${orders.id})`,
      totalSpentCents: sql<number>`coalesce(sum(${orders.totalCents}) filter (where ${orders.status} in ('paid', 'fulfilled')), 0)`,
    })
    .from(customers)
    .leftJoin(orders, eq(orders.customerId, customers.id))
    .groupBy(customers.id);

  const header = ["Email", "First name", "Last name", "Phone", "Marketing opt-in", "Order count", "Total spent (USD)"];
  const lines = [header.join(",")];

  for (const row of rows) {
    lines.push(
      [
        row.email,
        row.firstName ?? "",
        row.lastName ?? "",
        row.phone ?? "",
        row.marketingOptIn ? "yes" : "no",
        String(row.orderCount),
        (row.totalSpentCents / 100).toFixed(2),
      ]
        .map((v) => csvEscape(String(v)))
        .join(","),
    );
  }

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="quest-society-customers.csv"`,
    },
  });
}
