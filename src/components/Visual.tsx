import type { Product } from "@/lib/data";
// Shows the first product image if present, otherwise a colour block. Put image URLs in Product.images.
export default function Visual({ p, i = 0, className = "" }: { p: Product; i?: number; className?: string }) {
  const src = p.images[i];
  if (src) return <img src={src} alt={p.name} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  return (
    <div className={`flex h-full w-full items-end p-4 ${className}`} style={{ background: p.colors.length ? p.colors[i % p.colors.length].hex : "#D9DEE2" }}>
      <span className="font-display text-sm font-semibold text-white/80 mix-blend-difference">{p.category}</span>
    </div>
  );
}
