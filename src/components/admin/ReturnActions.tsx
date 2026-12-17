"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
export default function ReturnActions({ id, status }: { id: string; status: string }) {
  const r = useRouter(); const [v, setV] = useState(status); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  async function save() { setBusy(true); try { const { error } = await supabaseBrowser().from("return_requests").update({ status: v }).eq("id", id); if (error) setMsg(error.message); else r.refresh(); } catch { setMsg("Could not reach the server."); } finally { setBusy(false); } }
  return (<span className="flex items-center gap-2"><select className="field !w-36 !py-2" value={v} onChange={(e) => setV(e.target.value)}>{["requested", "approved", "rejected", "received", "refunded"].map((s) => <option key={s}>{s}</option>)}</select>
    <button className="btn-ghost !px-4 !py-2" onClick={save} disabled={busy || v === status}>Save</button>{msg && <span className="text-xs text-red-700">{msg}</span>}</span>);
}
