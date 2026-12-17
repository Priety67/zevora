"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function SendPush() {
  const r = useRouter(); const [f, setF] = useState({ title: "", body: "", link: "" }); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(""); const [bad, setBad] = useState(false);
  async function send() {
    setBusy(true); setMsg("");
    try {
      const res = await fetch("/api/push/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const j = (await res.json()) as { error?: string; sent?: number; failed?: number; removed?: number };
      if (!res.ok) { setBad(true); setMsg(j.error ?? "Sending failed."); } else { setBad(false); setMsg(`Sent to ${j.sent} device(s). Failed: ${j.failed}. Removed expired: ${j.removed}.`); setF({ title: "", body: "", link: "" }); r.refresh(); }
    } catch { setBad(true); setMsg("Could not reach the server."); } finally { setBusy(false); }
  }
  return (
    <div className="rounded-3xl bg-white p-6 text-sm">
      <h2 className="font-display text-xl font-bold">Send a notification</h2>
      <div className="mt-4 space-y-3">
        <label className="block">Title (up to 60)<input className="field mt-1" maxLength={60} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
        <label className="block">Message (up to 180)<textarea className="field mt-1 min-h-20" maxLength={180} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></label>
        <label className="block">Opens this page (optional, for example /collections/winter)<input className="field mt-1" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} /></label>
      </div>
      <button className="btn mt-4" disabled={busy || !f.title.trim() || !f.body.trim()} onClick={send}>{busy ? "Sending" : "Send to all devices"}</button>
      {msg && <p role="status" className={`mt-3 ${bad ? "text-red-700" : "text-emerald-700"}`}>{msg}</p>}
    </div>
  );
}
