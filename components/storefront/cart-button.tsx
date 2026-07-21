"use client";

import { ShoppingBag } from "lucide-react";
import { useCartUi } from "@/lib/store/cart-ui";

export function CartButton({ itemCount }: { itemCount: number }) {
  const open = useCartUi((s) => s.open);

  return (
    <button
      aria-label={`Open cart, ${itemCount} items`}
      onClick={open}
      className="relative flex h-9 w-9 items-center justify-center rounded-full hover:bg-accent"
    >
      <ShoppingBag className="h-5 w-5" />
      {itemCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
          {itemCount}
        </span>
      )}
    </button>
  );
}
