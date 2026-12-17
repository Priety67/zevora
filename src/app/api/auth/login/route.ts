import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { verifyRecaptcha, clientIp } from "@/lib/recaptcha";
export const runtime = "nodejs";
const out = (error: string, status = 400) => NextResponse.json({ error }, { status });
export async function POST(req: Request) {
  let b: { email?: string; password?: string; token?: string };
  try { b = await req.json(); } catch { return out("Bad request."); }
  if (!b.email || !b.password) return out("Email and password are required.");
  const v = await verifyRecaptcha(b.token, "LOGIN", clientIp(req), req.headers.get("user-agent") ?? undefined);
  if (!v.ok) return out(v.reason ?? "Security check failed.", 403);
  const { error } = await supabaseServer().auth.signInWithPassword({ email: b.email.trim(), password: b.password });
  if (error) return out(error.message, 401);
  return NextResponse.json({ ok: true });
}
