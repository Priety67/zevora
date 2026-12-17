"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { seasons, type SeasonKey } from "@/config/brand";

export default function AdminSettings() {
  const [season, setSeason] = useState<SeasonKey>("winter");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabaseBrowser()
      .from("store_settings")
      .select("key,value")
      .eq("key", "active_season")
      .maybeSingle()
      .then(({ data, error }) => {
        if (error && error.message.includes("store_settings")) {
          setMsg("Run supabase/09_settings_coupons.sql in Supabase SQL Editor first.");
          return;
        }
        if (data?.value?.season) {
          setSeason(data.value.season as SeasonKey);
        }
      });
  }, []);

  async function save() {
    setMsg("");
    setBusy(true);
    const { error } = await supabaseBrowser()
      .from("store_settings")
      .upsert({ key: "active_season", value: { season }, updated_at: new Date().toISOString() });
    setBusy(false);
    setMsg(error ? error.message : "Active season updated!");
  }

  return (
    <section className="max-w-2xl space-y-6">
      <h1 className="font-display text-3xl font-bold">Store Seasons &amp; Gateway</h1>

      <div className="rounded-3xl bg-white p-6">
        <h2 className="font-display text-lg font-bold">Payment Gateway</h2>
        <p className="mt-1 text-sm text-ink/70">
          <b>Razorpay</b> is active on checkout (UPI, Cards, Netbanking &amp; Wallets).
        </p>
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
        {busy ? "Saving..." : "Save season"}
      </button>
    </section>
  );
}
