"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
export default function BannerRowActions({ id, active, index, order }: { id: string; active: boolean; index: number; order: string[] }) {
  const r = useRouter(); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const run = async (fn: () => PromiseLike<{ error: { message: string } | null }[] | { error: { message: string } | null }>) => {
    setBusy(true); setErr("");
    try { const res = await fn(); const list = Array.isArray(res) ? res : [res]; const bad = list.find((x) => x.error); if (bad?.error) setErr(bad.error.message); else r.refresh(); }
    catch { setErr("Could not reach the server."); } finally { setBusy(false); }
  };
  const sb = () => supabaseBrowser();
  const move = (d: number) => {
    const j = index + d; if (j < 0 || j >= order.length) return;
    const next = [...order]; [next[index], next[j]] = [next[j], next[index]];
    run(() => Promise.all(next.map((bid, k) => sb().from("banners").update({ sort: k }).eq("id", bid))));
  };
  return (<>
    <button className="btn-ghost !px-3 !py-2" disabled={busy || index === 0} onClick={() => move(-1)} aria-label="Move up">Up</button>
    <button className="btn-ghost !px-3 !py-2" disabled={busy || index === order.length - 1} onClick={() => move(1)} aria-label="Move down">Down</button>
    <button className="btn-ghost !px-4 !py-2" disabled={busy} onClick={() => run(() => sb().from("banners").update({ active: !active }).eq("id", id))}>{active ? "Hide" : "Show"}</button>
    <button className="btn-ghost !px-4 !py-2" disabled={busy} onClick={() => { if (confirm("Delete this banner?")) run(() => sb().from("banners").delete().eq("id", id)); }}>Delete</button>
    {err && <p role="alert" className="w-full text-xs text-red-700">{err}</p>}
  </>);
}
