"use client";
import Link from "next/link";
import { inr, stockOf } from "@/lib/data";
import { useStore } from "@/lib/store";
import { useTotals } from "@/lib/totals";
import Visual from "@/components/Visual";

export default function CartPage() {
  const { remove, setQty } = useStore(); const t = useTotals();
  if (t.lines.length === 0) return (<div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="font-display text-3xl font-bold">Your bag is empty</h1><Link href="/shop" className="btn mt-6">Start shopping</Link></div>);
  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-[1fr_340px] md:px-8">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">Your bag</h1>
        <ul className="mt-6 divide-y divide-ink/10">
          {t.lines.map((l) => (
            <li key={l.i} className="flex gap-4 py-5">
              <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl"><Visual p={l.p} /></div>
              <div className="flex-1 text-sm">
                <Link href={`/product/${l.p.slug}`} className="font-semibold">{l.p.name}</Link>
                <p className="mt-1 text-ink/60">{l.color}, size {l.size}</p>
                <div className="mt-3 flex items-center gap-3">
                  <button className="btn-ghost !px-3 !py-1" onClick={() => setQty(l.i, l.qty - 1)} aria-label="Less">-</button><span>{l.qty}</span>
                  <button className="btn-ghost !px-3 !py-1" onClick={() => setQty(l.i, Math.min(stockOf(l.p, l.size, l.color), l.qty + 1))} aria-label="More">+</button>
                  <button className="ml-3 underline underline-offset-4" onClick={() => remove(l.i)}>Remove</button>
                </div>
              </div>
              <p className="text-sm font-semibold">{inr(l.p.price * l.qty)}</p>
            </li>
          ))}
        </ul>
      </div>
      <aside className="h-fit rounded-3xl bg-white p-6 text-sm">
        <h2 className="font-display text-xl font-bold">Summary</h2>
        <dl className="mt-4 space-y-2">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(t.sub)}</dd></div>
          <div className="flex justify-between"><dt>Discount</dt><dd>- {inr(t.discount)} (already applied)</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{t.fee === 0 ? "Free" : inr(t.fee)}</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-semibold"><dt>Total</dt><dd>{inr(t.total)}</dd></div>
        </dl>
        <Link href="/checkout" className="btn mt-6 w-full">Checkout</Link>
        <p className="mt-3 text-xs text-ink/50">Prices and stock are re-checked on the server once the database is connected.</p>
      </aside>
    </section>
  );
}
