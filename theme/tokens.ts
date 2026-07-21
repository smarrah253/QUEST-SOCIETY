/**
 * Brand integration point. Drop in real values here once brand assets are
 * finalized — components should read from this file rather than hardcoding
 * brand copy/links, so a rebrand never requires touching page code.
 *
 * Colors/fonts live in app/globals.css (the :root and .dark blocks) — swap
 * the oklch values there for the brand palette, and set --font-sans /
 * --font-heading to the brand's actual typeface (loaded via next/font).
 */
export const siteConfig = {
  name: "Quest Society",
  tagline: "TODO: brand tagline",
  logo: {
    src: "/logo.jpg",
    alt: "Quest Society",
  },
  // Sampled from /public/logo.jpg — piped into app/globals.css as
  // --brand-teal / --brand-coral. Update both places if the mark changes.
  brandColors: {
    black: "#0a0a0a",
    teal: "#8eece4",
    coral: "#dd6e5c",
  },
  social: {
    instagram: "https://instagram.com/questsociety",
    twitter: "https://x.com/questsociety",
    facebook: "https://facebook.com/questsociety",
    tiktok: "https://tiktok.com/@questsociety",
    youtube: "https://youtube.com/@questsociety",
  },
  contactEmail: "hello@questsociety.com",
} as const;
