"use client";
import { useMemo, useState } from "react";
import { Product } from "@/lib/data";
import ProductCard from "./ProductCard";

export default function ShopClient({ products, title, q = "" }: { products: Product[]; title: string; q?: string }) {
  const [query, setQuery] = useState(q); const [aud, setAud] = useState("all"); const [season, setSeason] = useState("all");
  const [max, setMax] = useState(5000); const [sort, setSort] = useState("rec"); const [size, setSize] = useState("all");
  const sizes = useMemo(() => Array.from(new Set(products.flatMap((p) => p.sizes))), [products]);
  const list = useMemo(() => {
    let l = products.filter((p) => (aud === "all" || p.audience === aud) && (season === "all" || p.season === season || p.season === "all")
      && p.price <= max && (size === "all" || p.sizes.includes(size)) && `${p.name} ${p.category} ${p.sku}`.toLowerCase().includes(query.toLowerCase()));
    if (sort === "lo") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "hi") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "new") l = [...l].sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    if (sort === "pop") l = [...l].sort((a, b) => Number(!!b.best) - Number(!!a.best));
    return l;
  }, [products, query, aud, season, max, sort, size]);
  const sel = "field !w-auto";
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-ink/60">{list.length} items</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <input className={`${sel} !w-full md:!w-64`} placeholder="Search name, category or SKU" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search" />
        <select className={sel} value={aud} onChange={(e) => setAud(e.target.value)} aria-label="Audience"><option value="all">Everyone</option><option value="men">Men</option><option value="women">Women</option><option value="kids">Kids</option></select>
        <select className={sel} value={season} onChange={(e) => setSeason(e.target.value)} aria-label="Season"><option value="all">All seasons</option><option value="winter">Winter</option><option value="summer">Summer</option><option value="monsoon">Monsoon</option></select>
        <select className={sel} value={size} onChange={(e) => setSize(e.target.value)} aria-label="Size"><option value="all">Any size</option>{sizes.map((s) => <option key={s}>{s}</option>)}</select>
        <select className={sel} value={max} onChange={(e) => setMax(Number(e.target.value))} aria-label="Price"><option value={5000}>Any price</option><option value={1000}>Under 1,000</option><option value={2000}>Under 2,000</option><option value={3000}>Under 3,000</option></select>
        <select className={sel} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort"><option value="rec">Recommended</option><option value="new">Newest</option><option value="lo">Price low to high</option><option value="hi">Price high to low</option><option value="pop">Popularity</option></select>
      </div>
      {list.length === 0 ? <p className="mt-16 text-center text-ink/60">{products.length === 0 ? "New styles are on the way. Check back soon." : "Nothing matches these filters. Clear a filter to see more."}</p> :
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{list.map((p) => <ProductCard key={p.slug} p={p} />)}</div>}
    </section>
  );
}
