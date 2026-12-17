"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
export default function RowActions({ id, published }: { id: string; published: boolean }) {
  const r = useRouter(); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  async function toggle() { setBusy(true); const { error } = await supabaseBrowser().from("products").update({ published: !published }).eq("id", id); setBusy(false); if (error) setErr(error.message); else r.refresh(); }
  async function del() { if (!confirm("Delete this product and its variants?")) return; setBusy(true); const { error } = await supabaseBrowser().from("products").delete().eq("id", id); setBusy(false); if (error) setErr(error.message); else r.refresh(); }
  return (<><button className="btn-ghost !px-4 !py-2" disabled={busy} onClick={toggle}>{published ? "Unpublish" : "Publish"}</button>
    <button className="btn-ghost !px-4 !py-2" disabled={busy} onClick={del}>Delete</button>{err && <p role="alert" className="w-full text-xs text-red-700">{err}</p>}</>);
}
