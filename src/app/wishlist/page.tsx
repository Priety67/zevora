"use client";
import Link from "next/link";
import type { Product } from "@/lib/data";
import { useStore } from "@/lib/store";
import { useCatalog } from "@/components/CatalogProvider";
import ProductCard from "@/components/ProductCard";
export default function Wishlist() {
  const { wish } = useStore(); const { get } = useCatalog();
  const items = wish.map(get).filter((p): p is Product => !!p);
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight">Wishlist</h1>
      {items.length === 0 ? <div className="py-16 text-center"><p className="text-ink/60">Tap the heart on any product to save it here.</p><Link href="/shop" className="btn mt-6">Browse products</Link></div> :
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{items.map((p) => <ProductCard key={p.slug} p={p} />)}</div>}
    </section>
  );
}
