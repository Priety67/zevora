import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { sendToTokens } from "@/lib/fcm";
export const runtime = "nodejs";
const err = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return err("Please log in.", 401);
  const roles = (await sb.from("user_roles").select("role")).data ?? [];
  if (!roles.some((r) => ["super_admin", "product_manager"].includes(r.role as string))) return err("Not allowed.", 403);
  let b: { title?: string; body?: string; link?: string };
  try { b = await req.json(); } catch { return err("Bad request.", 400); }
  const title = (b.title ?? "").trim(), body = (b.body ?? "").trim(), link = (b.link ?? "").trim();
  if (!title || title.length > 60) return err("Title is required (up to 60 characters).", 400);
  if (!body || body.length > 180) return err("Message is required (up to 180 characters).", 400);
  if (link && !(link.startsWith("/") || link.startsWith("https://"))) return err("Link must start with / or https://", 400);
  const tokens = ((await sb.from("push_tokens").select("token")).data ?? []).map((t) => t.token as string);
  if (!tokens.length) return err("No devices have turned on notifications yet.", 400);
  try {
    const res = await sendToTokens(tokens, { title, body, link: link || undefined });
    if (res.invalid.length) await sb.from("push_tokens").delete().in("token", res.invalid);
    await sb.from("push_messages").insert({ title, body, link: link || null, sent: res.sent, failed: res.failed, created_by: user.id });
    return NextResponse.json({ sent: res.sent, failed: res.failed, removed: res.invalid.length });
  } catch (e) { return err(e instanceof Error ? e.message : "Sending failed.", 500); }
}
