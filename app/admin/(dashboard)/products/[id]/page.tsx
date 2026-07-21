import { notFound } from "next/navigation";
import { getProductForAdmin } from "@/lib/admin/products";
import { ProductForm } from "@/components/admin/product-form";
import { VariantManager } from "@/components/admin/variant-manager";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getProductForAdmin(Number(id));
  if (!data) notFound();

  const { product, variants } = data;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-6 text-xl font-semibold tracking-tight">Edit product</h1>
        <ProductForm
          initial={{
            id: product.id,
            name: product.name,
            slug: product.slug,
            description: product.description ?? "",
            status: product.status,
            isFeatured: product.isFeatured,
            primaryImageUrl: product.primaryImageUrl ?? "",
          }}
        />
      </div>
      <div>
        <h2 className="mb-4 text-lg font-semibold tracking-tight">Variants</h2>
        <VariantManager productId={product.id} variants={variants} />
      </div>
    </div>
  );
}
