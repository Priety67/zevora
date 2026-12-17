"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { seasons, type SeasonKey } from "@/config/brand";

type Gateway = "famgateway" | "razorpay";

export default function AdminSettings() {
  const [gateway, setGateway] = useState<Gateway>("famgateway");
  const [season, setSeason] = useState<SeasonKey>("winter");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabaseBrowser()
      .from("store_settings")
      .select("key,value")
      .in("key", ["payment_gateway", "active_season"])
      .then(({ data, error }) => {
        if (error) {
          if (error.message.includes("store_settings")) {
            setMsg("Run supabase/09_settings_coupons.sql in Supabase SQL Editor first.");
          }
          return;
        }
        for (const row of data ?? []) {
          if (row.key === "payment_gateway" && row.value?.active) {
            setGateway(row.value.active as Gateway);
          }
          if (row.key === "active_season" && row.value?.season) {
            setSeason(row.value.season as SeasonKey);
          }
        }
      });
  }, []);

  async function save() {
    setMsg("");
    setBusy(true);
    const sb = supabaseBrowser();
    const now = new Date().toISOString();
    const [gRes, sRes] = await Promise.all([
      sb.from("store_settings").upsert({ key: "payment_gateway", value: { active: gateway }, updated_at: now }),
      sb.from("store_settings").upsert({ key: "active_season", value: { season }, updated_at: now }),
    ]);
    setBusy(false);
    if (gRes.error || sRes.error) {
      setMsg(gRes.error?.message || sRes.error?.message || "Failed to save settings.");
    } else {
      setMsg("Settings saved! Checkout gateway & active season updated.");
    }
  }

  return (
    <section className="max-w-2xl space-y-6">
      <h1 className="font-display text-3xl font-bold">Seasons & Payment Gateway</h1>

      <div className="rounded-3xl bg-white p-6">
        <h2 className="font-display text-lg font-bold">Active Payment Gateway</h2>
        <p className="mt-1 text-xs text-ink/60">Switch checkout payment gateway directly between FamGateway UPI and Razorpay.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {([
            ["famgateway", "FamGateway (UPI)", "0% fee instant UPI QR & intent"],
            ["razorpay", "Razorpay", "Cards, UPI, Netbanking (requires Razorpay keys)"],
          ] as const).map(([id, title, desc]) => (
            <button
              key={id}
              type="button"
              onClick={() => setGateway(id)}
              className={`rounded-2xl border p-4 text-left transition ${
                gateway === id ? "border-ink bg-ink text-white" : "border-ink/15 bg-fog/50 hover:border-ink/40"
              }`}
            >
              <p className="font-semibold">{title}</p>
              <p className={`mt-1 text-xs ${gateway === id ? "text-white/75" : "text-ink/60"}`}>{desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl bg-white p-6">
        <h2 className="font-display text-lg font-bold">Active Store Season</h2>
        <p className="mt-1 text-xs text-ink/60">Choose the featured season theme for your store.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {(Object.keys(seasons) as SeasonKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setSeason(k)}
              className={`rounded-2xl border p-4 text-left transition ${
                season === k ? "border-ink bg-ink text-white" : "border-ink/15 bg-fog/50 hover:border-ink/40"
              }`}
            >
              <p className="font-semibold">{seasons[k].label}</p>
              <p className={`mt-1 text-xs ${season === k ? "text-white/75" : "text-ink/60"}`}>{seasons[k].line}</p>
            </button>
          ))}
        </div>
      </div>

      {msg && <p role="status" className="text-sm text-ink/80">{msg}</p>}
      <button className="btn" onClick={save} disabled={busy}>
        {busy ? "Saving..." : "Save settings"}
      </button>
    </section>
  );
}
