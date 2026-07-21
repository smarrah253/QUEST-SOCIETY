import Link from "next/link";
import { siteConfig } from "@/theme/tokens";
import { NewsletterForm } from "@/components/storefront/newsletter-form";

// lucide-react dropped trademarked brand glyphs, so all social icons here are
// minimal inline SVGs to keep the icon set visually consistent.
function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function XIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M13.5 21.75v-8.25h2.77l.42-3.22h-3.19V8.24c0-.93.26-1.57 1.6-1.57h1.7V3.79A22.7 22.7 0 0 0 14.1 3.6c-2.5 0-4.2 1.53-4.2 4.33v2.32H7.12v3.22h2.78v8.25z" />
    </svg>
  );
}

function TikTokIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M16.6 5.82a4.28 4.28 0 0 1-3.14-1.4v9.9a5.6 5.6 0 1 1-4.8-5.55v2.2a3.4 3.4 0 1 0 2.6 3.3V2h2.2a4.28 4.28 0 0 0 3.14 3.42z" />
    </svg>
  );
}

function YoutubeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M22 12s0-3.4-.43-5.03a2.78 2.78 0 0 0-1.96-1.97C17.98 4.57 12 4.57 12 4.57s-5.98 0-7.61.43A2.78 2.78 0 0 0 2.43 7C2 8.6 2 12 2 12s0 3.4.43 5.03a2.78 2.78 0 0 0 1.96 1.97c1.63.43 7.61.43 7.61.43s5.98 0 7.61-.43a2.78 2.78 0 0 0 1.96-1.97C22 15.4 22 12 22 12zM9.98 15.02V8.98L15.5 12z" />
    </svg>
  );
}

const socialLinks = [
  { href: "https://instagram.com", label: "Instagram", Icon: InstagramIcon },
  { href: "https://x.com", label: "Twitter / X", Icon: XIcon },
  { href: "https://facebook.com", label: "Facebook", Icon: FacebookIcon },
  { href: "https://tiktok.com", label: "TikTok", Icon: TikTokIcon },
  { href: "https://youtube.com", label: "YouTube", Icon: YoutubeIcon },
];

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:flex-row sm:justify-between">
        <div className="space-y-3">
          <p className="text-sm font-semibold">Join the list</p>
          <NewsletterForm />
        </div>
        <div className="space-y-3">
          <p className="text-sm font-semibold">Follow</p>
          <div className="flex gap-3">
            {socialLinks.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-full border hover:bg-accent"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
          <nav className="flex flex-col gap-1 pt-2 text-sm text-muted-foreground">
            <Link href="/shop" className="hover:text-foreground">Shop</Link>
            <Link href="/gallery" className="hover:text-foreground">Gallery</Link>
          </nav>
        </div>
      </div>
      <div className="border-t px-4 py-4 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
      </div>
    </footer>
  );
}
