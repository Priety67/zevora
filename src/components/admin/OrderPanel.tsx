"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { ALL_STATUSES, STATUS_LABEL } from "@/lib/orders";
type P = { id: string; status: string; courier: string; awb: string; tracking_url: string; expected_delivery: string };
export default function OrderPanel({ o }: { o: P }) {
  const r = useRouter(); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const [current, setCurrent] = useState(o.status); const [status, setStatus] = useState(o.status); const [loc, setLoc] = useState(""); const [note, setNote] = useState(""); const [vis, setVis] = useState(true);
  const [sh, setSh] = useState({ courier: o.courier, awb: o.awb, tracking_url: o.tracking_url, expected_delivery: o.expected_delivery });
  const run = async (fn: () => Promise<string | null>) => { setBusy(true); setMsg(""); try { const e = await fn(); if (e) setMsg(e); else { setMsg("Saved."); r.refresh(); } } catch { setMsg("Could not reach the server."); } finally { setBusy(false); } };
  const addUpdate = () => { if (status === current && !loc.trim() && !note.trim()) { setMsg("Nothing new to add. Change the status or write a note."); return; } return run(async () => {
    const sb = supabaseBrowser(); const { data: { user } } = await sb.auth.getUser();
    const ev = await sb.from("order_events").insert({ order_id: o.id, status, location: loc || null, note: note || null, customer_visible: vis, created_by: user?.id ?? null });
    if (ev.error) return ev.error.message;
    const up = await sb.from("orders").update({ status, updated_at: new Date().toISOString() }).eq("id", o.id);
    if (up.error) return up.error.message; setLoc(""); setNote(""); setCurrent(status); return null;
  }); };
  const saveShipping = () => run(async () => {
    if (sh.tracking_url && !sh.tracking_url.startsWith("https://")) return "Tracking link must start with https://";
    const up = await supabaseBrowser().from("orders").update({ courier: sh.courier || null, awb: sh.awb || null, tracking_url: sh.tracking_url || null, expected_delivery: sh.expected_delivery || null, updated_at: new Date().toISOString() }).eq("id", o.id);
    return up.error ? up.error.message : null;
  });
  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-white p-6 text-sm">
        <h2 className="font-display text-xl font-bold">Update status and tracking</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label>Status<select className="field mt-1" value={status} onChange={(e) => setStatus(e.target.value)}>{ALL_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select></label>
          <label>Location (optional)<input className="field mt-1" value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="Example: Ranchi hub" /></label>
          <label className="md:col-span-2">Note<input className="field mt-1" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Shown on the timeline" /></label>
        </div>
        <label className="mt-3 flex items-center gap-2"><input type="checkbox" checked={vis} onChange={(e) => setVis(e.target.checked)} />Visible to the customer</label>
        <button className="btn mt-4" disabled={busy} onClick={addUpdate}>Add update</button>
      </div>
      <div className="rounded-3xl bg-white p-6 text-sm">
        <h2 className="font-display text-xl font-bold">Courier details</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label>Courier<input className="field mt-1" list="couriers" value={sh.courier} onChange={(e) => setSh({ ...sh, courier: e.target.value })} /><datalist id="couriers">{["Shadowfax", "Delhivery", "Blue Dart", "DTDC", "India Post", "Ecom Express"].map((c) => <option key={c} value={c} />)}</datalist></label>
          <label>Tracking number (AWB)<input className="field mt-1" value={sh.awb} onChange={(e) => setSh({ ...sh, awb: e.target.value })} /></label>
          <label>Tracking link<input className="field mt-1" value={sh.tracking_url} onChange={(e) => setSh({ ...sh, tracking_url: e.target.value })} placeholder="https://" /></label>
          <label>Expected delivery<input className="field mt-1" type="date" value={sh.expected_delivery} onChange={(e) => setSh({ ...sh, expected_delivery: e.target.value })} /></label>
        </div>
        <button className="btn mt-4" disabled={busy} onClick={saveShipping}>Save courier details</button>
      </div>
      {msg && <p role="status" className="text-sm">{msg}</p>}
    </div>
  );
}
