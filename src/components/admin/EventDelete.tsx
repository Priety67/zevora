"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
export default function EventDelete({ id }: { id: string }) {
  const r = useRouter(); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  async function del() {
    if (!confirm("Remove this timeline entry? The order status itself does not change.")) return;
    setBusy(true);
    try { const { error } = await supabaseBrowser().from("order_events").delete().eq("id", id); if (error) setErr(error.message); else r.refresh(); }
    catch { setErr("Could not reach the server."); } finally { setBusy(false); }
  }
  return (<span><button onClick={del} disabled={busy} className="mt-1 text-xs underline text-ink/60">Remove entry</button>{err && <span className="ml-2 text-xs text-red-700">{err}</span>}</span>);
}
