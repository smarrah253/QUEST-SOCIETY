"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db/client";
import { products, productVariants, productImages } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/require-admin";

const productSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens"),
  description: z.string().max(5000).optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  status: z.enum(["draft", "active", "archived"]),
  isFeatured: z.coerce.boolean().optional().default(false),
  primaryImageUrl: z.string().url().optional(),
});

export async function createProductAction(input: z.infer<typeof productSchema>) {
  await requireAdmin();
  const data = productSchema.parse(input);
  const [created] = await db.insert(products).values(data).returning();
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return created;
}

export async function updateProductAction(id: number, input: z.infer<typeof productSchema>) {
  await requireAdmin();
  const data = productSchema.parse(input);
  await db.update(products).set({ ...data, updatedAt: new Date() }).where(eq(products.id, id));
  revalidatePath("/admin/products");
  revalidatePath("/shop");
}

export async function archiveProductAction(id: number) {
  await requireAdmin();
  await db.update(products).set({ status: "archived", updatedAt: new Date() }).where(eq(products.id, id));
  revalidatePath("/admin/products");
  revalidatePath("/shop");
}

const variantSchema = z.object({
  productId: z.coerce.number().int().positive(),
  sku: z.string().min(1).max(100),
  size: z.string().min(1).max(50),
  color: z.string().min(1).max(50),
  priceCents: z.coerce.number().int().positive(),
  compareAtPriceCents: z.coerce.number().int().positive().optional(),
  inventoryQuantity: z.coerce.number().int().min(0).default(0),
  imageUrl: z.string().url().optional(),
});

export async function createVariantAction(input: z.infer<typeof variantSchema>) {
  await requireAdmin();
  const data = variantSchema.parse(input);
  const [created] = await db.insert(productVariants).values(data).returning();
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return created;
}

export async function updateVariantAction(id: number, input: Partial<z.infer<typeof variantSchema>>) {
  await requireAdmin();
  await db.update(productVariants).set({ ...input, updatedAt: new Date() }).where(eq(productVariants.id, id));
  revalidatePath("/admin/products");
  revalidatePath("/shop");
}

export async function adjustInventoryAction(variantId: number, quantity: number) {
  await requireAdmin();
  await db
    .update(productVariants)
    .set({ inventoryQuantity: quantity, updatedAt: new Date() })
    .where(eq(productVariants.id, variantId));
  revalidatePath("/admin/products");
}

const productImageSchema = z.object({
  productId: z.coerce.number().int().positive(),
  variantId: z.coerce.number().int().positive().optional(),
  url: z.string().url(),
  altText: z.string().max(300).optional(),
  sortOrder: z.coerce.number().int().default(0),
});

export async function addProductImageAction(input: z.infer<typeof productImageSchema>) {
  await requireAdmin();
  const data = productImageSchema.parse(input);
  const [created] = await db.insert(productImages).values(data).returning();
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return created;
}
