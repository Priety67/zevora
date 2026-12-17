"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { brand } from "@/config/brand";
const SAMPLE = [["Oversized Heavy Tee", 999], ["Fleece Pullover Hoodie", 1899], ["Quilted Puffer Jacket", 3499], ["Flowy Midi Dress", 1799], ["Relaxed Fit Denim", 2199], ["Kids Rain Jacket", 1199]] as const;
export default function AddTestOrder() {
  const r = useRouter(); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState("");
  async function add() {
    setBusy(true); setMsg("");
    try {
      const sb = supabaseBrowser(); const { data: { user } } = await sb.auth.getUser(); if (!user) return setMsg("Please log in again.");
      const no = await sb.rpc("next_order_no"); if (no.error) return setMsg(no.error.message);
      const [name, price] = SAMPLE[Math.floor(Math.random() * SAMPLE.length)]; const qty = 1 + Math.floor(Math.random() * 2);
      const sub = price * qty, disc = Math.round(sub * 0.1), fee = sub >= brand.delivery.freeAbove ? 0 : brand.delivery.fee;
      const o = await sb.from("orders").insert({ order_no: no.data as string, user_id: user.id, status: "confirmed", payment_status: "paid", customer_name: "Test Customer", phone: "9999999999", email: user.email,
        address: { name: "Test Customer", phone: "9999999999", line1: "12 Test Street", city: "Bokaro Steel City", state: "Jharkhand", pin: "827001" }, subtotal: sub, discount: disc, delivery_fee: fee, total: sub - disc + fee, is_test: true }).select("id").single();
      if (o.error) return setMsg(o.error.message);
      const it = await sb.from("order_items").insert({ order_id: o.data.id, product_name: name, size: "M", color: "Black", qty, price });
      if (it.error) return setMsg(it.error.message);
      const ev = await sb.from("order_events").insert({ order_id: o.data.id, status: "confirmed", location: "Online", note: "Payment received", customer_visible: true, created_by: user.id });
      if (ev.error) return setMsg(ev.error.message);
      r.refresh();
    } catch { setMsg("Could not reach the server."); } finally { setBusy(false); }
  }
  return (<span><button className="btn-ghost" onClick={add} disabled={busy}>{busy ? "Please wait" : "Add test order"}</button>{msg && <span role="alert" className="ml-3 text-xs text-red-700">{msg}</span>}</span>);
}
