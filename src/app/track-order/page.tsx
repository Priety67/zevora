"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
export default function Track() {
  const r = useRouter(); const [no, setNo] = useState("");
  return (
    <section className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="font-display text-4xl font-bold tracking-tight">Track your order</h1>
      <p className="mt-3 text-ink/70">Enter your order number, for example ZV-1001. You need to be logged in to the account that placed the order.</p>
      <form className="mt-6 flex gap-3" onSubmit={(e) => { e.preventDefault(); if (no.trim()) r.push(`/account/orders/${encodeURIComponent(no.trim().toUpperCase())}`); }}>
        <input className="field" placeholder="Order number" value={no} onChange={(e) => setNo(e.target.value)} aria-label="Order number" />
        <button className="btn">Track</button>
      </form>
      <p className="mt-6 text-sm text-ink/60">Or see all your orders in <Link href="/account/orders" className="underline">My orders</Link>.</p>
    </section>
  );
}
