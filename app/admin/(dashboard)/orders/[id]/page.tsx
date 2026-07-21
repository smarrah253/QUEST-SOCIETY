import { notFound } from "next/navigation";
import { getOrderForAdmin } from "@/lib/admin/orders";
import { formatMoney } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { markOrderFulfilledAction } from "@/app/actions/admin/orders";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getOrderForAdmin(Number(id));
  if (!data) notFound();

  const { order, items } = data;
  const address = order.shippingAddress as { name: string; line1: string; line2?: string; city: string; state: string; postalCode: string; country: string };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">Order {order.orderNumber}</h1>
        <Badge>{order.status}</Badge>
      </div>

      <div className="space-y-1 text-sm">
        <p className="font-medium">Contact</p>
        <p>{order.email}</p>
        {order.phone && <p>{order.phone}</p>}
      </div>

      <div className="space-y-1 text-sm">
        <p className="font-medium">Shipping address</p>
        <p>{address.name}</p>
        <p>{address.line1}{address.line2 ? `, ${address.line2}` : ""}</p>
        <p>{address.city}, {address.state} {address.postalCode}</p>
        <p>{address.country}</p>
      </div>

      <div className="space-y-2">
        <p className="font-medium">Items</p>
        {items.map((item) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span>{item.productNameSnapshot} ({item.variantLabelSnapshot}) x{item.quantity}</span>
            <span>{formatMoney(item.subtotalCents)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t pt-2 font-medium">
          <span>Total</span>
          <span>{formatMoney(order.totalCents, order.currency)}</span>
        </div>
      </div>

      {order.status === "paid" && (
        <form action={markOrderFulfilledAction.bind(null, order.id)}>
          <Button type="submit">Mark fulfilled</Button>
        </form>
      )}
    </div>
  );
}
