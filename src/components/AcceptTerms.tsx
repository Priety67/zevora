"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase/client";
import { brand } from "@/config/brand";
export default function AcceptTerms({ userId }: { userId: string }) {
  const r = useRouter(); const [ok, setOk] = useState(false); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState("");
  async function save() {
    setBusy(true);
    try {
      const { error } = await supabaseBrowser().from("terms_acceptance").insert({ user_id: userId, policy_version: brand.termsVersion });
      if (error) return setMsg(error.message);
      sessionStorage.removeItem("zv-terms"); r.refresh();
    } catch { setMsg("Could not reach the server. Try again."); } finally { setBusy(false); }
  }
  useEffect(() => { if (sessionStorage.getItem("zv-terms") === "1") { setOk(true); save(); } }, []); // eslint-disable-line
  return (
    <section className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl font-bold">One last step</h1>
      <p className="mt-3 text-sm text-ink/70">Please accept our terms to continue.</p>
      <label className="mt-6 flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1" checked={ok} onChange={(e) => setOk(e.target.checked)} />
        <span>I accept the <Link href="/terms" className="underline">Terms and Conditions</Link> and acknowledge the <Link href="/privacy-policy" className="underline">Privacy Policy</Link>.</span></label>
      <button className="btn mt-6 w-full" disabled={!ok || busy} onClick={save}>{busy ? "Please wait" : "Continue"}</button>
      {msg && <p role="alert" className="mt-3 text-sm text-red-700">{msg}</p>}
    </section>
  );
}
