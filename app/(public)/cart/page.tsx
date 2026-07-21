import Link from "next/link";
import { getCart } from "@/lib/cart/server";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { CartLineItem } from "@/components/storefront/cart-line-item";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const { items, subtotalCents } = await getCart();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-8 text-2xl font-semibold tracking-tight">Your Bag</h1>
      {items.length === 0 ? (
        <div className="space-y-4 text-center">
          <p className="text-muted-foreground">Your bag is empty.</p>
          <Button render={<Link href="/shop" />}>Continue shopping</Button>
        </div>
      ) : (
        <div className="space-y-6">
          <div>
            {items.map((item) => (
              <CartLineItem key={item.id} item={item} />
            ))}
          </div>
          <div className="flex items-center justify-between border-t pt-4 text-lg font-medium">
            <span>Subtotal</span>
            <span>{formatMoney(subtotalCents)}</span>
          </div>
          <Button render={<Link href="/checkout" />} size="lg" className="w-full">
            Checkout
          </Button>
        </div>
      )}
    </div>
  );
}
