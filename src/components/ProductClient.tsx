"use client";
import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Product, inr, stockOf } from "@/lib/data";
import { useStore } from "@/lib/store";
import Visual from "./Visual";

export default function ProductClient({ p }: { p: Product }) {
  const { add, wish, toggleWish } = useStore();
  const [size, setSize] = useState(""); const [color, setColor] = useState(p.colors[0]?.name ?? ""); const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0); const [msg, setMsg] = useState("");
  const count = p.images.length || p.colors.length || 1;
  const avail = (s: string, c = color) => stockOf(p, s, c);
  const cur = size ? avail(size) : p.stock;
  const out = p.stock <= 0;
  const pickColor = (name: string, i: number) => { setColor(name); if (!p.images.length) setImg(i); if (size && avail(size, name) <= 0) setSize(""); setQty(1); setMsg(""); };
  const addNow = () => {
    if (!size) { setMsg("Choose a size first."); return false; }
    const st = avail(size); if (st <= 0) { setMsg("This size is out of stock in this colour."); return false; }
    add({ slug: p.slug, size, color, qty: Math.min(qty, st) }); setMsg("Added to your bag."); return true;
  };
  return (
    <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-2 md:px-8">
      <div>
        <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-white"><Visual p={p} i={img} /></div>
        <div className="mt-3 flex gap-2 overflow-x-auto">{Array.from({ length: count }).map((_, i) => (
          <button key={i} onClick={() => setImg(i)} aria-label={`View image ${i + 1}`} className={`h-16 w-14 shrink-0 overflow-hidden rounded-xl border-2 ${img === i ? "border-ink" : "border-transparent"}`}><Visual p={p} i={i} /></button>
        ))}</div>
      </div>
      <div className="md:sticky md:top-24 md:self-start">
        <h1 className="font-display text-4xl font-bold tracking-tight">{p.name}</h1>
        <p className="mt-3 text-xl"><span className="font-semibold">{inr(p.price)}</span> <span className="text-ink/45 line-through">{inr(p.mrp)}</span> <span className="text-base text-season">{Math.round((1 - p.price / p.mrp) * 100)}% off</span></p>
        {p.colors.length > 0 && (<>
          <p className="mt-6 text-sm font-semibold">Colour: {color}</p>
          <div className="mt-2 flex gap-2">{p.colors.map((c, i) => (<button key={c.name} onClick={() => pickColor(c.name, i)} aria-label={c.name} className={`h-9 w-9 rounded-full border-2 ${color === c.name ? "border-ink" : "border-ink/15"}`} style={{ background: c.hex }} />))}</div>
        </>)}
        <div className="mt-6 flex items-center justify-between"><p className="text-sm font-semibold">Size</p><Link href="/size-guide" className="text-sm underline underline-offset-4">Size guide</Link></div>
        <div className="mt-2 flex flex-wrap gap-2">{p.sizes.map((s) => { const ok = avail(s) > 0; return (
          <button key={s} disabled={!ok} onClick={() => { setSize(s); setQty(1); setMsg(""); }} aria-pressed={size === s}
            className={`min-w-14 rounded-xl border px-4 py-2 text-sm ${size === s ? "border-ink bg-ink text-white" : "border-ink/20"} ${ok ? "" : "cursor-not-allowed line-through opacity-35"}`}>{s}</button>); })}</div>
        <div className="mt-6 flex items-center gap-3"><p className="text-sm font-semibold">Quantity</p>
          <button className="btn-ghost !px-4 !py-1.5" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Less">-</button><span className="w-6 text-center">{qty}</span>
          <button className="btn-ghost !px-4 !py-1.5" onClick={() => setQty(Math.max(1, Math.min(cur, qty + 1)))} aria-label="More">+</button></div>
        <p className="mt-3 text-sm text-ink/60">{out ? "Out of stock" : size && cur < 5 ? `Only ${cur} left` : "In stock"}</p>
        <div className="mt-6 flex gap-3">
          <button className="btn flex-1" disabled={out} onClick={addNow}>Add to bag</button>
          <button className="btn-ghost" onClick={() => { if (addNow()) window.location.href = "/cart"; }} disabled={out}>Buy now</button>
          <button className="btn-ghost !px-4" onClick={() => toggleWish(p.slug)} aria-label="Wishlist" aria-pressed={wish.includes(p.slug)}><Heart size={18} fill={wish.includes(p.slug) ? "currentColor" : "none"} /></button>
        </div>
        {msg && <p role="status" className="mt-3 text-sm">{msg}</p>}
        {p.description && <p className="mt-8 border-t border-ink/10 pt-6 text-sm leading-relaxed text-ink/80">{p.description}</p>}
        <dl className="mt-6 space-y-4 text-sm">
          {p.material && <div><dt className="font-semibold">Material</dt><dd className="text-ink/70">{p.material}</dd></div>}
          {p.care && <div><dt className="font-semibold">Care</dt><dd className="text-ink/70">{p.care}</dd></div>}
          <div><dt className="font-semibold">Delivery</dt><dd className="text-ink/70">Shipped through an external courier. Tracking appears on your order page once dispatched.</dd></div>
        </dl>
      </div>
    </section>
  );
}
