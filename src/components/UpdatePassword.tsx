"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function UpdatePassword() {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (pw.length < 8) return setMsg("Password must be at least 8 characters.");
    setBusy(true);
    try {
      const { error } = await supabaseBrowser().auth.updateUser({ password: pw });
      if (error) setMsg(error.message);
      else {
        setPw("");
        setMsg("Password updated successfully.");
      }
    } catch {
      setMsg("Could not update password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="mt-6 rounded-3xl bg-white p-6">
      <h2 className="font-display text-lg font-bold">Change / Reset Password</h2>
      <p className="mt-1 text-xs text-ink/60">Set a new password for your account (8+ characters).</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="password"
          className="field flex-1"
          placeholder="New password (8+ characters)"
          minLength={8}
          required
          value={pw}
          onChange={(e) => setPw(e.target.value)}
        />
        <button className="btn whitespace-nowrap" disabled={busy}>
          {busy ? "Saving..." : "Update password"}
        </button>
      </div>
      {msg && <p role="status" className="mt-3 text-sm text-ink/80">{msg}</p>}
    </form>
  );
}
