import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { verifyRecaptcha, clientIp } from "@/lib/recaptcha";
import { brand } from "@/config/brand";
export const runtime = "nodejs";
const out = (error: string, status = 400) => NextResponse.json({ error }, { status });
export async function POST(req: Request) {
  let b: { email?: string; token?: string };
  try { b = await req.json(); } catch { return out("Bad request."); }
  const email = (b.email ?? "").trim().toLowerCase();
  if (!email) return out("Email is required.");
  const v = await verifyRecaptcha(b.token, "RECOVER", clientIp(req), req.headers.get("user-agent") ?? undefined);
  if (!v.ok) return out(v.reason ?? "Security check failed.", 403);
  const origin =
    req.headers.get("origin")?.trim() ||
    (process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? brand.site);
  const redirectTo = `${origin.replace(/\/$/, "")}/auth/callback?next=/account`;
  const { error } = await supabaseServer().auth.resetPasswordForEmail(email, { redirectTo });
  if (error) return out(error.message, 400);
  return NextResponse.json({ ok: true });
}
