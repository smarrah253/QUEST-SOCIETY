import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export interface FeaturedProduct {
  slug: string;
  name: string;
  description: string | null;
  primaryImageUrl: string | null;
}

export function FeaturedHero({ product }: { product: FeaturedProduct | null }) {
  if (!product) {
    return (
      <section className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Quest Society</h1>
        <p className="max-w-md text-muted-foreground">New releases are on the way. Check back soon.</p>
        <Button render={<Link href="/shop" />} size="lg">
          Shop all
        </Button>
      </section>
    );
  }

  return (
    <section className="relative flex min-h-[70vh] items-end overflow-hidden bg-muted">
      {product.primaryImageUrl && (
        <Image
          src={product.primaryImageUrl}
          alt={product.name}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-16 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-teal">New release</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{product.name}</h1>
        {product.description && (
          <p className="mt-3 max-w-md text-white/80">{product.description}</p>
        )}
        <Button render={<Link href={`/shop/${product.slug}`} />} size="lg" className="mt-6">
          Shop now
        </Button>
      </div>
    </section>
  );
}
