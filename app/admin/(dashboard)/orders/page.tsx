import Link from "next/link";
import { listOrdersForAdmin } from "@/lib/admin/orders";
import { formatMoney } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const dynamic = "force-dynamic";

const statusVariant: Record<string, "default" | "secondary" | "destructive"> = {
  paid: "default",
  fulfilled: "secondary",
  pending: "secondary",
  cancelled: "destructive",
  refunded: "destructive",
};

export default async function AdminOrdersPage() {
  const orderList = await listOrdersForAdmin();

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold tracking-tight">Orders</h1>
      {orderList.length === 0 ? (
        <p className="text-muted-foreground">No orders yet.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Total</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {orderList.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{order.orderNumber}</TableCell>
                <TableCell>{order.email}</TableCell>
                <TableCell>
                  <Badge variant={statusVariant[order.status] ?? "secondary"}>{order.status}</Badge>
                </TableCell>
                <TableCell>{formatMoney(order.totalCents, order.currency)}</TableCell>
                <TableCell>
                  <Link href={`/admin/orders/${order.id}`} className="text-sm underline">
                    View
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
