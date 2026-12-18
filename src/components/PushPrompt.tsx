"use client";
import { useEffect, useState } from "react";
import { enablePush } from "@/lib/push-client";
type S = "hidden" | "ask" | "on" | "blocked" | "unsupported";
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };

export default function PushPrompt({ variant }: { variant: "banner" | "card" }) {
  const [s, setS] = useState<S>("hidden"); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (variant === "banner" && !process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY) return;
    if (typeof navigator !== "undefined" && navigator.userAgent.includes("ZevoraApp")) return;
    if (!("Notification" in window) || !("serviceWorker" in navigator)) { setS("unsupported"); return; }
    const p = Notification.permission;
    if (p === "granted") setS("on"); else if (p === "denied") setS("blocked");
    else if (variant === "card") setS("ask");
    else if (get("zv-push-dismissed") !== "1") { const t = setTimeout(() => setS("ask"), 8000); return () => clearTimeout(t); }
  }, [variant]);
  async function turnOn() {
    setBusy(true); setMsg("");
    try { const r = await enablePush(); setMsg(r.message); setS(r.ok ? "on" : Notification.permission === "denied" ? "blocked" : "ask"); }
    catch (e) { setMsg(e instanceof Error ? e.message : "Something went wrong."); } finally { setBusy(false); }
  }
  function dismiss() { try { localStorage.setItem("zv-push-dismissed", "1"); } catch {} setS("hidden"); }
  if (variant === "banner") {
    if (s !== "ask") return null;
    return (
      <div role="dialog" aria-label="Notifications" className="fixed inset-x-3 bottom-24 z-40 rounded-2xl bg-white p-4 text-sm shadow-xl md:inset-x-auto md:bottom-6 md:right-6 md:w-96">
        <p className="font-semibold">Get order updates and new-drop alerts?</p>
        <p className="mt-1 text-ink/60">We will only send useful updates.</p>
        <div className="mt-3 flex gap-2"><button className="btn !px-5 !py-2" disabled={busy} onClick={turnOn}>{busy ? "Please wait" : "Allow"}</button><button className="btn-ghost !px-5 !py-2" onClick={dismiss}>Not now</button></div>
        {msg && <p role="status" className="mt-2 text-xs text-red-700">{msg}</p>}
      </div>
    );
  }
  if (s === "hidden") return null;
  return (
    <div className="mt-8 rounded-3xl bg-white p-6 text-sm">
      <p className="font-semibold">Notifications</p>
      {s === "on" && <p className="mt-1 text-ink/70">Notifications are on for this device.</p>}
      {s === "blocked" && <p className="mt-1 text-ink/70">Notifications are blocked for this site. Allow them from your browser's site settings, then reload.</p>}
      {s === "unsupported" && <p className="mt-1 text-ink/70">This browser cannot receive website notifications. On iPhone, add the site to your Home Screen first.</p>}
      {s === "ask" && (<><p className="mt-1 text-ink/70">Get updates when your order moves, and about new arrivals.</p><button className="btn mt-3" disabled={busy} onClick={turnOn}>{busy ? "Please wait" : "Turn on notifications"}</button></>)}
      {msg && <p role="status" className="mt-2 text-xs text-ink/70">{msg}</p>}
    </div>
  );
}
