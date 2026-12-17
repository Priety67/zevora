"use client";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Product, inr } from "@/lib/data";
import { useStore } from "@/lib/store";
import Visual from "./Visual";

export default function ProductCard({ p }: { p: Product }) {
  const { wish, toggleWish } = useStore(); const on = wish.includes(p.slug);
  const off = Math.round((1 - p.price / p.mrp) * 100);
  return (
    <div className="group">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-white">
        <Link href={`/product/${p.slug}`} aria-label={p.name}><div className="h-full w-full transition duration-500 group-hover:scale-105"><Visual p={p} /></div></Link>
        <button onClick={() => toggleWish(p.slug)} aria-label="Toggle wishlist" aria-pressed={on} className="absolute right-3 top-3 rounded-full bg-white/90 p-2">
          <Heart size={16} fill={on ? "currentColor" : "none"} />
        </button>
        {p.isNew && <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-[11px] text-white">New</span>}
      </div>
      <Link href={`/product/${p.slug}`} className="mt-3 block">
        <p className="text-sm font-medium">{p.name}</p>
        <p className="mt-1 text-sm"><span className="font-semibold">{inr(p.price)}</span> <span className="text-ink/45 line-through">{inr(p.mrp)}</span> <span className="text-season">{off}% off</span></p>
      </Link>
    </div>
  );
}
