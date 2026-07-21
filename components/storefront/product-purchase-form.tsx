"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format";
import { useCartUi } from "@/lib/store/cart-ui";
import { addToCartAction } from "@/app/actions/cart";

export interface PurchaseVariant {
  id: number;
  size: string;
  color: string;
  priceCents: number;
  inventoryQuantity: number;
}

export function ProductPurchaseForm({ variants }: { variants: PurchaseVariant[] }) {
  const sizes = useMemo(() => Array.from(new Set(variants.map((v) => v.size))), [variants]);
  const colors = useMemo(() => Array.from(new Set(variants.map((v) => v.color))), [variants]);

  const [size, setSize] = useState(sizes[0]);
  const [color, setColor] = useState(colors[0]);
  const [isPending, startTransition] = useTransition();
  const openCart = useCartUi((s) => s.open);

  const selected = variants.find((v) => v.size === size && v.color === color);
  const inStock = (selected?.inventoryQuantity ?? 0) > 0;

  function handleAddToCart() {
    if (!selected) return;
    startTransition(async () => {
      await addToCartAction({ variantId: selected.id, quantity: 1 });
      toast.success("Added to bag");
      openCart();
    });
  }

  return (
    <div className="space-y-6">
      {selected && <p className="text-xl font-medium">{formatMoney(selected.priceCents)}</p>}

      <div className="space-y-2">
        <p className="text-sm font-medium">Color</p>
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`rounded-full border px-3 py-1 text-sm ${
                c === color ? "border-foreground bg-foreground text-background" : "hover:border-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Size</p>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => {
            const available = variants.some((v) => v.size === s && v.color === color && v.inventoryQuantity > 0);
            return (
              <button
                key={s}
                onClick={() => setSize(s)}
                disabled={!available}
                className={`rounded-full border px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-40 ${
                  s === size ? "border-foreground bg-foreground text-background" : "hover:border-foreground"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      <Button size="lg" className="w-full" disabled={!inStock || isPending} onClick={handleAddToCart}>
        {!selected ? "Select options" : inStock ? "Add to bag" : "Out of stock"}
      </Button>
    </div>
  );
}
