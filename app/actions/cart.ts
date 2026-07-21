"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as cartLib from "@/lib/cart/server";

const addToCartSchema = z.object({
  variantId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
});

export async function addToCartAction(input: { variantId: number; quantity?: number }) {
  const parsed = addToCartSchema.parse(input);
  await cartLib.addToCart(parsed.variantId, parsed.quantity ?? 1);
  revalidatePath("/", "layout");
}

export async function updateCartItemAction(cartItemId: number, quantity: number) {
  await cartLib.updateCartItemQuantity(cartItemId, quantity);
  revalidatePath("/", "layout");
}

export async function removeCartItemAction(cartItemId: number) {
  await cartLib.removeCartItem(cartItemId);
  revalidatePath("/", "layout");
}
