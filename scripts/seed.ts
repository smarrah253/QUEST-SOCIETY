import bcrypt from "bcryptjs";
import { db } from "@/lib/db/client";
import { adminUsers, categories, products, productVariants } from "@/lib/db/schema";

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@questsociety.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "changeme123";

  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await db
    .insert(adminUsers)
    .values({ email: adminEmail, passwordHash, name: "Quest Society Admin", role: "owner" })
    .onConflictDoNothing({ target: adminUsers.email });
  console.log(`Admin user ready: ${adminEmail} / ${adminPassword}`);

  const [category] = await db
    .insert(categories)
    .values({ name: "Apparel", slug: "apparel", sortOrder: 0 })
    .onConflictDoNothing({ target: categories.slug })
    .returning();

  const categoryId = category?.id ?? (await db.query.categories.findFirst())?.id;

  const [product] = await db
    .insert(products)
    .values({
      name: "Quest Society Tee",
      slug: "quest-society-tee",
      description: "Heavyweight cotton tee with an embroidered Quest Society mark.",
      categoryId,
      status: "active",
      isFeatured: true,
      primaryImageUrl: "https://placehold.co/800x1000/0a0a0a/ffffff?text=Quest+Society",
    })
    .onConflictDoNothing({ target: products.slug })
    .returning();

  if (product) {
    await db.insert(productVariants).values([
      { productId: product.id, sku: "QS-TEE-BLK-S", size: "S", color: "Black", priceCents: 4500, inventoryQuantity: 20 },
      { productId: product.id, sku: "QS-TEE-BLK-M", size: "M", color: "Black", priceCents: 4500, inventoryQuantity: 20 },
      { productId: product.id, sku: "QS-TEE-BLK-L", size: "L", color: "Black", priceCents: 4500, inventoryQuantity: 20 },
    ]);
    console.log(`Seeded product: ${product.name}`);
  } else {
    console.log("Product already exists, skipped.");
  }

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
