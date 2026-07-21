"use client";

import { useTransition } from "react";
import Image from "next/image";
import { Minus, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format";
import { updateCartItemAction, removeCartItemAction } from "@/app/actions/cart";

export interface CartLineItemData {
  id: number;
  quantity: number;
  priceCents: number;
  size: string;
  color: string;
  productName: string;
  productSlug: string;
  imageUrl: string | null;
  primaryImageUrl: string | null;
}

export function CartLineItem({ item }: { item: CartLineItemData }) {
  const [isPending, startTransition] = useTransition();
  const image = item.imageUrl ?? item.primaryImageUrl;

  return (
    <div className="flex gap-4 py-4 border-b last:border-b-0">
      <div className="relative h-20 w-16 flex-shrink-0 overflow-hidden rounded bg-muted">
        {image && (
          <Image src={image} alt={item.productName} fill className="object-cover" sizes="64px" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-medium">{item.productName}</p>
            <p className="text-xs text-muted-foreground">
              {item.size} / {item.color}
            </p>
          </div>
          <button
            aria-label="Remove item"
            className="text-muted-foreground hover:text-foreground"
            disabled={isPending}
            onClick={() => startTransition(() => removeCartItemAction(item.id))}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-6 w-6"
              disabled={isPending}
              onClick={() => startTransition(() => updateCartItemAction(item.id, item.quantity - 1))}
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className="w-4 text-center text-sm">{item.quantity}</span>
            <Button
              variant="outline"
              size="icon"
              className="h-6 w-6"
              disabled={isPending}
              onClick={() => startTransition(() => updateCartItemAction(item.id, item.quantity + 1))}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <p className="text-sm font-medium">{formatMoney(item.priceCents * item.quantity)}</p>
        </div>
      </div>
    </div>
  );
}
