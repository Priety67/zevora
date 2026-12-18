// Single source of truth for brand, navigation, delivery rules and season palettes.
export const brand = {
  name: "Zevora",
  tagline: "Style Without Season",
  description: "Trending clothing for men, women and kids, for every season.",
  termsVersion: "2026-11-21", // bump when Terms change
  contact: { email: "support@zevoraclothes.shop", phone: "+91 9288685064", hours: "Mon–Sat, 10 AM – 7 PM IST" }, // fill these in; the Contact page shows what is set
  site: process.env.NEXT_PUBLIC_SITE_URL || "https://zevoraclothes.shop",
  // Business rules quoted in the policy pages. Change them here and every page updates.
  policy: { dispatch: "1-3 business days", delivery: "3-7 business days", returnDays: 7, refund: "5-7 business days", jurisdiction: "India" },
  delivery: { freeAbove: 1999, fee: 99 }, // later: read from the delivery_fee_rules table
  nav: [
    { label: "Men", href: "/men" }, { label: "Women", href: "/women" }, { label: "Kids", href: "/kids" },
    { label: "Winter", href: "/collections/winter" }, { label: "Summer", href: "/collections/summer" },
    { label: "Monsoon", href: "/collections/monsoon" }, { label: "New", href: "/new-arrivals" },
  ],
};
export const seasons = {
  winter:  { label: "Winter",  season: "86 130 186", soft: "226 236 247", line: "Layers that hold the warmth." },
  summer:  { label: "Summer",  season: "224 142 24", soft: "252 238 212", line: "Light fabrics, loud colour." },
  monsoon: { label: "Monsoon", season: "46 120 102", soft: "214 236 229", line: "Quick-dry fits for wet days." },
} as const;
export type SeasonKey = keyof typeof seasons;
