import { redirect } from "next/navigation";
import { getCart } from "@/lib/cart/server";
import { formatMoney } from "@/lib/format";
import { CheckoutForm } from "@/components/storefront/checkout-form";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const { items, subtotalCents } = await getCart();
  if (items.length === 0) redirect("/cart");

  const paypalClientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  if (!paypalClientId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-destructive">
          Checkout is not configured yet — set NEXT_PUBLIC_PAYPAL_CLIENT_ID.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-10 px-4 py-12 sm:grid-cols-[1.2fr_1fr]">
      <div>
        <h1 className="mb-8 text-2xl font-semibold tracking-tight">Checkout</h1>
        <CheckoutForm paypalClientId={paypalClientId} />
      </div>
      <div className="space-y-4 rounded-md border p-4">
        <h2 className="font-medium">Order summary</h2>
        {items.map((item) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span>
              {item.productName} ({item.size}/{item.color}) x{item.quantity}
            </span>
            <span>{formatMoney(item.priceCents * item.quantity)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t pt-3 font-medium">
          <span>Subtotal</span>
          <span>{formatMoney(subtotalCents)}</span>
        </div>
      </div>
    </div>
  );
}
