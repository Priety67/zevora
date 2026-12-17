"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

type Coupon = {
  id: string;
  code: string;
  discount_type: "percent" | "flat";
  discount_value: number;
  min_order: number;
  active: boolean;
};

export default function AdminCoupons() {
  const [list, setList] = useState<Coupon[]>([]);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "flat">("percent");
  const [val, setVal] = useState("10");
  const [minOrder, setMinOrder] = useState("0");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data, error } = await supabaseBrowser().from("coupons").select("*").order("created_at", { ascending: false });
    if (error) setMsg(error.message.includes("coupons") ? "Run supabase/09_settings_coupons.sql in Supabase SQL Editor first." : error.message);
    else setList((data as Coupon[]) ?? []);
  };

  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const clean = code.trim().toUpperCase();
    const num = Number(val);
    if (!clean || !(num > 0)) return setMsg("Enter a valid coupon code and discount value.");
    setBusy(true);
    const { error } = await supabaseBrowser().from("coupons").insert({
      code: clean,
      discount_type: type,
      discount_value: num,
      min_order: Math.max(0, Number(minOrder) || 0),
      active: true,
    });
    setBusy(false);
    if (error) return setMsg(error.message);
    setCode("");
    setMsg(`Coupon ${clean} added.`);
    load();
  }

  async function toggle(c: Coupon) {
    await supabaseBrowser().from("coupons").update({ active: !c.active }).eq("id", c.id);
    load();
  }

  async function remove(id: string) {
    await supabaseBrowser().from("coupons").delete().eq("id", id);
    load();
  }

  return (
    <section className="max-w-3xl">
      <h1 className="font-display text-3xl font-bold">Coupons</h1>
      <form onSubmit={add} className="mt-6 grid gap-3 rounded-3xl bg-white p-6 md:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1 block font-medium">Coupon code</span>
          <input className="field uppercase" placeholder="e.g. ZEVORA10" value={code} onChange={(e) => setCode(e.target.value)} required />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Discount type</span>
          <select className="field" value={type} onChange={(e) => setType(e.target.value as "percent" | "flat")}>
            <option value="percent">Percentage (%)</option>
            <option value="flat">Flat (Rs.)</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">{type === "percent" ? "Discount (%)" : "Discount (Rs.)"}</span>
          <input className="field" type="number" min={1} max={type === "percent" ? 90 : undefined} value={val} onChange={(e) => setVal(e.target.value)} required />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium">Minimum order (Rs.)</span>
          <input className="field" type="number" min={0} value={minOrder} onChange={(e) => setMinOrder(e.target.value)} />
        </label>
        <div className="md:col-span-2">
          <button className="btn" disabled={busy}>{busy ? "Saving..." : "Create coupon"}</button>
        </div>
      </form>

      {msg && <p role="status" className="mt-4 text-sm text-ink/80">{msg}</p>}

      <div className="mt-6 space-y-3">
        {list.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 text-sm">
            <div>
              <span className="font-bold tracking-wide">{c.code}</span>
              <span className="ml-3 text-ink/70">
                {c.discount_type === "percent" ? `${c.discount_value}% off` : `Rs. ${c.discount_value} off`}
                {Number(c.min_order) > 0 ? ` (min Rs. ${c.min_order})` : ""}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => toggle(c)} className={`rounded-full px-3 py-1 text-xs font-medium ${c.active ? "bg-emerald-100 text-emerald-800" : "bg-fog text-ink/60"}`}>
                {c.active ? "Active" : "Paused"}
              </button>
              <button type="button" onClick={() => remove(c.id)} className="text-xs text-red-700 underline">Delete</button>
            </div>
          </div>
        ))}
        {list.length === 0 && !msg && <p className="text-sm text-ink/60">No coupons created yet.</p>}
      </div>
    </section>
  );
}
