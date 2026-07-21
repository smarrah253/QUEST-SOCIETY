import { notFound } from "next/navigation";
import Link from "next/link";
import { getOrderById } from "@/lib/orders";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function ConfirmationPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const data = await getOrderById(Number(orderId));
  if (!data) notFound();

  const { order, items } = data;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Thank you.</h1>
      <p className="mt-2 text-muted-foreground">
        Order #{order.orderNumber} is {order.status === "paid" ? "confirmed" : "processing"}.
      </p>

      <div className="mt-8 space-y-2 rounded-md border p-4 text-left">
        {items.map((item) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span>
              {item.productNameSnapshot} ({item.variantLabelSnapshot}) x{item.quantity}
            </span>
            <span>{formatMoney(item.subtotalCents)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t pt-3 font-medium">
          <span>Total</span>
          <span>{formatMoney(order.totalCents, order.currency)}</span>
        </div>
      </div>

      <Button render={<Link href="/shop" />} className="mt-8">
        Continue shopping
      </Button>
    </div>
  );
}
