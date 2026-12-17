// SAMPLE DATA. Replace these functions with Supabase queries; keep the shapes and the pages keep working.
export type Season = "winter" | "summer" | "monsoon" | "all";
export type Audience = "men" | "women" | "kids";
export type Product = {
  slug: string; name: string; sku: string; audience: Audience; category: string; season: Season;
  price: number; mrp: number; deliveryFee?: number | null; sizes: string[]; colors: { name: string; hex: string }[]; stock: number;
  trending?: boolean; best?: boolean; isNew?: boolean; material: string; care: string; images: string[];
  variants: { size: string; color: string; stock: number }[]; description?: string;
};
export const inr = (n: number) => "Rs. " + n.toLocaleString("en-IN");
const A = ["S", "M", "L", "XL"], K = ["4-5Y", "6-7Y", "8-9Y", "10-11Y"];
const col = (name: string, hex: string) => ({ name, hex });
const mk = (slug: string, name: string, audience: Audience, category: string, season: Season, price: number, mrp: number,
  colors: { name: string; hex: string }[], f: Partial<Product> = {}): Product => ({
  slug, name, sku: "ZV-" + slug.slice(0, 4).toUpperCase(), audience, category, season, price, mrp,
  sizes: audience === "kids" ? K : A, colors, stock: 20, material: "100% cotton (edit per product)",
  care: "Machine wash cold, dry in shade", images: [], variants: [], ...f,
});
export const products: Product[] = [
  mk("oversized-heavy-tee", "Oversized Heavy Tee", "men", "Oversized T-shirts", "all", 999, 1299, [col("Bone", "#E6E0D4"), col("Slate", "#3B4652")], { trending: true, best: true }),
  mk("quilted-puffer-jacket", "Quilted Puffer Jacket", "men", "Jackets", "winter", 3499, 4499, [col("Ink", "#1B2430"), col("Olive", "#59604A")], { trending: true, isNew: true }),
  mk("fleece-pullover-hoodie", "Fleece Pullover Hoodie", "men", "Hoodies", "winter", 1899, 2399, [col("Ash", "#9AA3AB"), col("Navy", "#22304A")], { best: true }),
  mk("linen-camp-shirt", "Linen Camp Shirt", "men", "Shirts", "summer", 1499, 1899, [col("Sand", "#D8C7A3"), col("Sky", "#9CBBD6")], { isNew: true }),
  mk("relaxed-denim", "Relaxed Fit Denim", "men", "Jeans", "all", 2199, 2799, [col("Indigo", "#2D4263")], { best: true }),
  mk("ribbed-knit-sweater", "Ribbed Knit Sweater", "women", "Sweaters", "winter", 1999, 2599, [col("Oat", "#DCCFB8"), col("Plum", "#5B3A52")], { trending: true }),
  mk("flowy-midi-dress", "Flowy Midi Dress", "women", "Dresses", "summer", 1799, 2299, [col("Marigold", "#E3A21A"), col("Rose", "#D98A8A")], { trending: true, isNew: true }),
  mk("cropped-boxy-top", "Cropped Boxy Top", "women", "Tops", "summer", 799, 999, [col("White", "#F4F4F2"), col("Mint", "#A8D5C2")], { best: true }),
  mk("storm-shell-jacket", "Storm Shell Jacket", "women", "Jackets", "monsoon", 2799, 3499, [col("Moss", "#3E6B5C"), col("Black", "#15181C")], { isNew: true }),
  mk("wide-leg-trousers", "Wide Leg Trousers", "women", "Trousers", "all", 1699, 2199, [col("Stone", "#B9B2A6"), col("Charcoal", "#383D43")]),
  mk("kids-winter-set", "Kids Thermal Set", "kids", "Winterwear", "winter", 1299, 1699, [col("Berry", "#A23B5F"), col("Teal", "#2F7F86")], { best: true }),
  mk("kids-rain-jacket", "Kids Rain Jacket", "kids", "Boys clothing", "monsoon", 1199, 1499, [col("Yellow", "#E8B923")], { trending: true, isNew: true }),
];
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const related = (p: Product) => products.filter((x) => x.slug !== p.slug && (x.audience === p.audience || x.season === p.season)).slice(0, 4);
export const sampleOrders: Record<string, { courier: string; awb: string; eta: string; events: { status: string; place: string; time: string; note: string }[] }> = {
  "ZV-1001": { courier: "Shadowfax (sample)", awb: "SAMPLE123456", eta: "Sample date", events: [
    { status: "Order Confirmed", place: "Online", time: "Day 1, 10:12", note: "Payment received" },
    { status: "Packed", place: "Warehouse", time: "Day 1, 18:40", note: "Packed and ready for pickup" },
    { status: "Shipped", place: "Origin hub", time: "Day 2, 09:05", note: "Handed to courier" },
    { status: "In Transit", place: "Sorting hub", time: "Day 3, 14:30", note: "Arrived at sorting hub" },
  ] },
};
export const info: Record<string, { title: string; body: string[] }> = {
  "about": { title: "About Zevora", body: ["Zevora makes clothing for men, women and kids that works in every season: heavy layers for winter, light fabrics for summer and quick-dry pieces for the rains.", "Edit this page from the admin settings once the database is connected."] },
  "contact": { title: "Contact us", body: ["Add your support email, phone number and address in src/config/brand.ts or the website settings table.", "Replies to order queries should quote the order number."] },
  "faq": { title: "Frequently asked questions", body: ["How do I track my order? Open Track order and enter your order number.", "How is delivery booked? Orders are shipped through an external courier; tracking details are added by our team and appear on your tracking page.", "Which payments are accepted? Online payments only (UPI, cards, net banking) once the payment gateway is enabled."] },
  "size-guide": { title: "Size guide", body: ["Add your measurement chart per category here. Measure chest, waist and length in centimetres and compare with the product page."] },
  "shipping-policy": { title: "Shipping policy", body: ["Template text: describe delivery areas, dispatch time, courier partners and delivery fee rules. Replace with your own policy before launch."] },
  "returns-refunds": { title: "Returns and refunds", body: ["Template text: describe the return window, condition of items, refund method and timelines. Replace with your own policy before launch."] },
  "privacy-policy": { title: "Privacy policy", body: ["Template text: describe what data you collect (account, address, optional delivery location), why, how long you keep it and how users can request deletion. Have it reviewed before launch."] },
  "terms": { title: "Terms and conditions", body: ["Template text: describe use of the site, orders, pricing, payments and liability. Have it reviewed before launch."] },
  "cancellation-policy": { title: "Cancellation policy", body: ["Template text: describe when an order can be cancelled and how refunds work. Replace with your own policy before launch."] },
};

// Stock for one size+colour. Falls back to total stock for products without variants.
export const stockOf = (p: Product, size: string, color: string) =>
  p.variants.length ? (p.variants.find((v) => v.size === size && v.color === color)?.stock ?? 0) : p.stock;

export type Banner = { id: string; title: string; subtitle: string; cta: string; link: string; image: string; mobile: string };

/** Compute order delivery fee: uses per-product deliveryFee when configured (0 = free), else store default. */
export function calcDeliveryFee(items: { p: Pick<Product, "deliveryFee"> }[], sub: number, defaultRule: { freeAbove: number; fee: number }) {
  if (sub === 0 || items.length === 0) return 0;
  const hasCustom = items.some((x) => typeof x.p.deliveryFee === "number");
  if (!hasCustom) return sub >= defaultRule.freeAbove ? 0 : defaultRule.fee;
  return Math.max(...items.map((x) => (typeof x.p.deliveryFee === "number" ? x.p.deliveryFee : 0)));
}
