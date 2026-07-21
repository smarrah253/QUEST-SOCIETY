import "server-only";
import { db } from "@/lib/db/client";
import { products, productVariants, productImages } from "@/lib/db/schema";
import { and, asc, eq, min } from "drizzle-orm";

export async function listActiveProducts() {
  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      primaryImageUrl: products.primaryImageUrl,
      minPriceCents: min(productVariants.priceCents),
    })
    .from(products)
    .leftJoin(productVariants, eq(productVariants.productId, products.id))
    .where(eq(products.status, "active"))
    .groupBy(products.id)
    .orderBy(asc(products.createdAt));

  return rows.map((r) => ({ ...r, minPriceCents: r.minPriceCents ?? 0 }));
}

export async function getFeaturedProduct() {
  const [product] = await db
    .select()
    .from(products)
    .where(and(eq(products.status, "active"), eq(products.isFeatured, true)))
    .orderBy(asc(products.createdAt))
    .limit(1);
  return product ?? null;
}

export async function getProductBySlug(slug: string) {
  const [product] = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.status, "active")))
    .limit(1);

  if (!product) return null;

  const variants = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, product.id));

  const images = await db
    .select()
    .from(productImages)
    .where(eq(productImages.productId, product.id))
    .orderBy(asc(productImages.sortOrder));

  return { product, variants, images };
}
