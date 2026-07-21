import { FeaturedHero } from "@/components/storefront/featured-hero";
import { getFeaturedProduct } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featured = await getFeaturedProduct();

  return <FeaturedHero product={featured} />;
}
