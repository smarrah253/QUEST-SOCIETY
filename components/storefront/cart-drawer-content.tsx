import Link from "next/link";
import { getCart } from "@/lib/cart/server";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { CartLineItem } from "@/components/storefront/cart-line-item";

export async function CartDrawerContent() {
  const { items, subtotalCents } = await getCart();

  if (items.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 py-16 text-center">
        <p className="text-sm text-muted-foreground">Your bag is empty.</p>
        <Button render={<Link href="/shop" />} variant="outline" size="sm">
          Continue shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1">
        {items.map((item) => (
          <CartLineItem key={item.id} item={item} />
        ))}
      </div>
      <div className="space-y-3 border-t py-4">
        <div className="flex items-center justify-between text-sm font-medium">
          <span>Subtotal</span>
          <span>{formatMoney(subtotalCents)}</span>
        </div>
        <p className="text-xs text-muted-foreground">Shipping and taxes calculated at checkout.</p>
        <Button render={<Link href="/checkout" />} className="w-full">
          Checkout
        </Button>
        <Button render={<Link href="/cart" />} variant="outline" className="w-full">
          View bag
        </Button>
      </div>
    </div>
  );
}
