import Image from "next/image";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/products";
import { ProductPurchaseForm } from "@/components/storefront/product-purchase-form";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) notFound();

  const { product, variants, images } = data;
  const gallery = images.length > 0 ? images : product.primaryImageUrl ? [{ id: 0, url: product.primaryImageUrl, altText: product.name }] : [];

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2">
      <div className="space-y-4">
        {gallery.length === 0 ? (
          <div className="aspect-[3/4] rounded-md bg-muted" />
        ) : (
          gallery.map((img) => (
            <div key={img.id} className="relative aspect-[3/4] overflow-hidden rounded-md bg-muted">
              <Image src={img.url} alt={img.altText ?? product.name} fill className="object-cover" sizes="50vw" />
            </div>
          ))
        )}
      </div>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{product.name}</h1>
        {product.description && <p className="mt-2 text-muted-foreground">{product.description}</p>}
        <div className="mt-6">
          <ProductPurchaseForm variants={variants} />
        </div>
      </div>
    </div>
  );
}
