import Link from "next/link";
import Image from "next/image";
import { getCart } from "@/lib/cart/server";
import { siteConfig } from "@/theme/tokens";
import { CartButton } from "@/components/storefront/cart-button";

export async function Header() {
  const { items } = await getCart();
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <Image src={siteConfig.logo.src} alt={siteConfig.logo.alt} width={32} height={32} className="rounded-full" priority />
          {siteConfig.name}
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium sm:flex">
          <Link href="/shop" className="hover:text-muted-foreground">
            Shop
          </Link>
          <Link href="/gallery" className="hover:text-muted-foreground">
            Gallery
          </Link>
        </nav>
        <CartButton itemCount={itemCount} />
      </div>
    </header>
  );
}
