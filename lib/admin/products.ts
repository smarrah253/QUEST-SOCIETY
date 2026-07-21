import "server-only";
import { db } from "@/lib/db/client";
import { products, productVariants, productImages, categories } from "@/lib/db/schema";
import { asc, desc, eq } from "drizzle-orm";

export async function listAllProductsForAdmin() {
  return db.select().from(products).orderBy(desc(products.createdAt));
}

export async function getProductForAdmin(id: number) {
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!product) return null;

  const variants = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, id))
    .orderBy(asc(productVariants.size));

  const images = await db
    .select()
    .from(productImages)
    .where(eq(productImages.productId, id))
    .orderBy(asc(productImages.sortOrder));

  return { product, variants, images };
}

export async function listCategories() {
  return db.select().from(categories).orderBy(asc(categories.sortOrder));
}
