"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
export default function ReturnRequest({ orderId, userId }: { orderId: string; userId: string }) {
  const r = useRouter(); const [reason, setReason] = useState("Size did not fit"); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState("");
  async function send() {
    setBusy(true);
    try { const { error } = await supabaseBrowser().from("return_requests").insert({ order_id: orderId, user_id: userId, reason }); if (error) setMsg(error.message); else r.refresh(); }
    catch { setMsg("Could not reach the server. Try again."); } finally { setBusy(false); }
  }
  return (
    <div className="mt-6 rounded-3xl bg-white p-6 text-sm">
      <p className="font-semibold">Need to return this order?</p>
      <select className="field mt-3" value={reason} onChange={(e) => setReason(e.target.value)}>{["Size did not fit", "Not as expected", "Damaged or defective", "Wrong item received", "Changed my mind"].map((x) => <option key={x}>{x}</option>)}</select>
      <button className="btn mt-3" onClick={send} disabled={busy}>{busy ? "Please wait" : "Request return"}</button>
      {msg && <p role="alert" className="mt-2 text-red-700">{msg}</p>}
    </div>
  );
}
