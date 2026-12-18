"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { recaptchaToken } from "@/lib/recaptcha-client";
import { brand } from "@/config/brand";

type Reply = { ok?: boolean; error?: string; session?: boolean };
async function call(path: string, body: object): Promise<Reply> {
  const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = (await res.json().catch(() => ({}))) as Reply;
  return res.ok ? j : { error: j.error ?? "Something went wrong. Please try again." };
}

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const reg = mode === "register"; const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", pw: "", pw2: "" });
  const [terms, setTerms] = useState(false); const [show, setShow] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (reg && f.pw !== f.pw2) return setMsg("Passwords do not match.");
    if (reg && !terms) return setMsg("Please accept the Terms and Privacy Policy.");
    setBusy(true);
    try {
      const email = f.email.trim().toLowerCase();
      const sb = supabaseBrowser();
      if (reg) {
        await recaptchaToken("SIGNUP");
        const { data, error } = await sb.auth.signUp({
          email,
          password: f.pw,
          options: {
            emailRedirectTo: `${location.origin}/auth/callback`,
            data: { full_name: f.name.trim(), terms_accepted: true, terms_version: brand.termsVersion },
          },
        });
        if (error) return setMsg(error.message);
        if (!data.session) {
          setOtpStep(true);
          setCooldown(60);
          return setMsg(
            "6-digit OTP sent to your email! Enter it below (or check spam folder)."
          );
        }
      } else {
        await recaptchaToken("LOGIN");
        const { error } = await sb.auth.signInWithPassword({ email, password: f.pw });
        if (error) {
          const m = (error.message || "").toLowerCase();
          if (m.includes("invalid login") || m.includes("invalid") && m.includes("credentials")) {
            return setMsg(
              "Invalid email or password. Use the correct password, or tap ‘Forgot password’. If you just signed up, confirm your email first."
            );
          }
          return setMsg(error.message || "Could not log in. Please try again.");
        }
      }
      const next = new URLSearchParams(location.search).get("next");
      router.push(next && next.startsWith("/") ? next : "/account");
      router.refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setMsg("");
    if (reg && !terms) return setMsg("Please accept the Terms and Privacy Policy first.");
    try {
      if (reg) sessionStorage.setItem("zv-terms", "1");
      const { error } = await supabaseBrowser().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/auth/callback`, queryParams: { prompt: "select_account" } } });
      if (error) setMsg(error.message);
    } catch (err) { setMsg(`Error: ${err instanceof Error ? err.message : String(err)}`); }
  }

  async function forgot() {
    setMsg("");
    if (!f.email) return setMsg("Type your email first, then tap Forgot password.");
    try {
      const r = await call("/api/auth/forgot", { email: f.email.trim(), token: await recaptchaToken("RECOVER") });
      setMsg(
        r.error ??
          "If an account exists for this email, a password reset link has been sent. Check inbox and spam folder."
      );
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const code = otp.trim();
    if (!/^\d{6}$/.test(code)) return setMsg("Enter the 6-digit OTP code from your email.");
    setBusy(true);
    try {
      const email = f.email.trim().toLowerCase();
      const { error } = await supabaseBrowser().auth.verifyOtp({ email, token: code, type: "signup" });
      if (error) return setMsg(error.message);
      const next = new URLSearchParams(location.search).get("next");
      router.push(next && next.startsWith("/") ? next : "/account");
      router.refresh();
    } catch {
      setMsg("Verification failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resendCode() {
    if (cooldown > 0) return;
    setMsg("");
    setBusy(true);
    try {
      const { error } = await supabaseBrowser().auth.resend({ type: "signup", email: f.email.trim().toLowerCase() });
      if (error) setMsg(error.message);
      else {
        setCooldown(60);
        setMsg("New 6-digit OTP sent to your email.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-4xl font-bold tracking-tight">
        {otpStep ? "Verify email OTP" : reg ? "Create account" : "Welcome back"}
      </h1>
      {otpStep ? (
        <form className="mt-8 space-y-4" onSubmit={verifyCode}>
          <p className="text-sm text-ink/70">
            Enter the 6-digit code sent to <b>{f.email}</b>
          </p>
          <input
            className="field text-center font-mono text-2xl tracking-[0.4em]"
            type="tel"
            inputMode="numeric"
            maxLength={6}
            placeholder="000000"
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
          />
          <button className="btn w-full" disabled={busy || otp.length !== 6}>
            {busy ? "Verifying..." : "Verify & Continue"}
          </button>
          <button type="button" onClick={resendCode} disabled={busy || cooldown > 0} className="btn-ghost w-full">
            {cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend OTP"}
          </button>
          {msg && <p role="status" className="text-sm text-ink/80">{msg}</p>}
        </form>
      ) : (
      <form className="mt-8 space-y-4" onSubmit={submit}>
        <button type="button" className="btn-ghost w-full" onClick={google}>Continue with Google</button>
        {reg && <input className="field" placeholder="Full name" required value={f.name} onChange={set("name")} />}
        <input className="field" type="email" placeholder="Email" required value={f.email} onChange={set("email")} />
        <div className="relative"><input className="field pr-16" type={show ? "text" : "password"} placeholder="Password (8+ characters)" required minLength={8} value={f.pw} onChange={set("pw")} />
          <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-3 text-sm underline">{show ? "Hide" : "Show"}</button></div>
        {reg && <input className="field" type={show ? "text" : "password"} placeholder="Confirm password" required minLength={8} value={f.pw2} onChange={set("pw2")} />}
        {reg && (<label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-1" />
          <span>I accept the <Link href="/terms" className="underline">Terms and Conditions</Link> and acknowledge the <Link href="/privacy-policy" className="underline">Privacy Policy</Link>.</span></label>)}
        <button className="btn w-full" disabled={busy || (reg && !terms)}>{busy ? "Please wait" : reg ? "Create account" : "Log in"}</button>
        {msg && <p role="status" className="text-sm text-ink/80">{msg}</p>}
        <p className="text-xs text-ink/50">This site is protected by reCAPTCHA and the Google <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> and <a className="underline" href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a> apply.</p>
      </form>
      )}
      <p className="mt-6 text-sm">{reg ? <>Already have an account? <Link href="/login" className="underline">Log in</Link></> : <>New here? <Link href="/register" className="underline">Create account</Link> &middot; <button type="button" onClick={forgot} className="underline">Forgot password</button></>}</p>
    </section>
  );
}
