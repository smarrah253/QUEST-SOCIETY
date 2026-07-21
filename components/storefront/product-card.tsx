import Image from "next/image";
import Link from "next/link";
import { formatMoney } from "@/lib/format";

export interface ProductCardData {
  slug: string;
  name: string;
  primaryImageUrl: string | null;
  minPriceCents: number;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-muted">
        {product.primaryImageUrl && (
          <Image
            src={product.primaryImageUrl}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          />
        )}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <h3 className="text-sm font-medium">{product.name}</h3>
        <p className="text-sm text-muted-foreground">{formatMoney(product.minPriceCents)}</p>
      </div>
    </Link>
  );
}
