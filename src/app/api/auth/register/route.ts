import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { verifyRecaptcha, clientIp } from "@/lib/recaptcha";
import { brand } from "@/config/brand";
export const runtime = "nodejs";
const out = (error: string, status = 400) => NextResponse.json({ error }, { status });
export async function POST(req: Request) {
  let b: { name?: string; email?: string; password?: string; terms?: boolean; token?: string };
  try { b = await req.json(); } catch { return out("Bad request."); }
  const name = (b.name ?? "").trim(), email = (b.email ?? "").trim();
  if (!name || !email) return out("Name and email are required.");
  if (!b.password || b.password.length < 8) return out("Password must be at least 8 characters.");
  if (b.terms !== true) return out("Please accept the Terms and Privacy Policy.");
  const v = await verifyRecaptcha(b.token, "SIGNUP", clientIp(req), req.headers.get("user-agent") ?? undefined);
  if (!v.ok) return out(v.reason ?? "Security check failed.", 403);
  const origin = req.headers.get("origin") ?? brand.site;
  const { data, error } = await supabaseServer().auth.signUp({ email, password: b.password, options: { emailRedirectTo: `${origin}/auth/callback`, data: { full_name: name, terms_accepted: true, terms_version: brand.termsVersion } } });
  if (error) return out(error.message, 400);
  return NextResponse.json({ ok: true, session: !!data.session });
}
