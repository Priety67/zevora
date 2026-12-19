"use client";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Product, inr } from "@/lib/data";
import { useStore } from "@/lib/store";
import Visual from "./Visual";

export default function ProductCard({ p }: { p: Product }) {
  const { wish, toggleWish } = useStore();
  const on = wish.includes(p.slug);
  const off = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  const tag = p.trending ? "Trending" : p.best ? "Most Selling" : p.isNew ? "New" : "";

  return (
    <div className="group">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-white">
        <Link href={`/product/${p.slug}`} aria-label={p.name}>
          <div className="h-full w-full transition duration-500 group-hover:scale-105">
            <Visual p={p} />
          </div>
        </Link>
        <button
          onClick={() => toggleWish(p.slug)}
          aria-label="Toggle wishlist"
          aria-pressed={on}
          className="absolute right-2.5 top-2.5 rounded-full bg-white/90 p-2 shadow-sm"
        >
          <Heart size={15} fill={on ? "currentColor" : "none"} />
        </button>
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1">
          {tag && (
            <span className="rounded-full bg-ink/90 px-2.5 py-0.5 text-[10px] font-semibold text-white">
              {tag}
            </span>
          )}
          {off > 0 && (
            <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
              {off}% OFF
            </span>
          )}
        </div>
      </div>
      <Link href={`/product/${p.slug}`} className="mt-2.5 block">
        <p className="truncate text-sm font-medium">{p.name}</p>
        <p className="mt-0.5 text-xs sm:text-sm">
          <span className="font-semibold">{inr(p.price)}</span>{" "}
          {p.mrp > p.price && <span className="text-ink/45 line-through">{inr(p.mrp)}</span>}{" "}
          {off > 0 && <span className="font-semibold text-emerald-700">{off}% off</span>}
        </p>
      </Link>
    </div>
  );
}
