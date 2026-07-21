import "server-only";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { db } from "@/lib/db/client";
import { carts, cartItems, productVariants, products } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";

const CART_COOKIE = "cart_token";
const CART_TTL_DAYS = 30;

/** Read-only — safe to call from Server Components (page renders). */
async function readCartToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(CART_COOKIE)?.value ?? null;
}

/**
 * Creates the cart cookie if missing. Next.js only allows writing cookies
 * from a Server Action or Route Handler, so this must never be called from
 * a plain Server Component render — use readCartToken()/getCart() there.
 */
async function getOrCreateCartToken(): Promise<string> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(CART_COOKIE)?.value;
  if (existing) return existing;

  const token = randomUUID();
  cookieStore.set(CART_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * CART_TTL_DAYS,
    path: "/",
  });
  return token;
}

async function findCartByToken(token: string) {
  const [cart] = await db.select().from(carts).where(eq(carts.cartToken, token)).limit(1);
  return cart ?? null;
}

async function getOrCreateCart() {
  const token = await getOrCreateCartToken();
  const existing = await findCartByToken(token);
  if (existing) return existing;

  const expiresAt = new Date(Date.now() + CART_TTL_DAYS * 24 * 60 * 60 * 1000);
  const [created] = await db
    .insert(carts)
    .values({ cartToken: token, expiresAt })
    .returning();
  return created;
}

async function itemsForCart(cartId: number) {
  const items = await db
    .select({
      id: cartItems.id,
      quantity: cartItems.quantity,
      priceAtAddCents: cartItems.priceAtAddCents,
      variantId: productVariants.id,
      sku: productVariants.sku,
      size: productVariants.size,
      color: productVariants.color,
      priceCents: productVariants.priceCents,
      inventoryQuantity: productVariants.inventoryQuantity,
      imageUrl: productVariants.imageUrl,
      productName: products.name,
      productSlug: products.slug,
      primaryImageUrl: products.primaryImageUrl,
    })
    .from(cartItems)
    .innerJoin(productVariants, eq(cartItems.variantId, productVariants.id))
    .innerJoin(products, eq(productVariants.productId, products.id))
    .where(eq(cartItems.cartId, cartId));

  const subtotalCents = items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
  return { items, subtotalCents };
}

/**
 * Safe to call from Server Components — never writes a cookie. If no cart
 * cookie exists yet, returns an empty cart without touching the DB.
 */
export async function getCart() {
  const token = await readCartToken();
  const cart = token ? await findCartByToken(token) : null;

  if (!cart) {
    return { cart: null as (typeof carts.$inferSelect) | null, items: [], subtotalCents: 0 };
  }

  const { items, subtotalCents } = await itemsForCart(cart.id);
  return { cart, items, subtotalCents };
}

/** Only call from Server Actions / Route Handlers (writes the cart cookie). */
export async function addToCart(variantId: number, quantity: number) {
  const cart = await getOrCreateCart();

  const [variant] = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.id, variantId))
    .limit(1);
  if (!variant) throw new Error("Variant not found");

  const [existingItem] = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.cartId, cart.id), eq(cartItems.variantId, variantId)))
    .limit(1);

  if (existingItem) {
    await db
      .update(cartItems)
      .set({ quantity: existingItem.quantity + quantity, updatedAt: new Date() })
      .where(eq(cartItems.id, existingItem.id));
  } else {
    await db.insert(cartItems).values({
      cartId: cart.id,
      variantId,
      quantity,
      priceAtAddCents: variant.priceCents,
    });
  }
}

export async function updateCartItemQuantity(cartItemId: number, quantity: number) {
  if (quantity <= 0) {
    await db.delete(cartItems).where(eq(cartItems.id, cartItemId));
    return;
  }
  await db.update(cartItems).set({ quantity, updatedAt: new Date() }).where(eq(cartItems.id, cartItemId));
}

export async function removeCartItem(cartItemId: number) {
  await db.delete(cartItems).where(eq(cartItems.id, cartItemId));
}
