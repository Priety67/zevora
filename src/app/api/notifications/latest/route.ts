import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ notification: null });

  try {
    const sb = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input: RequestInfo | URL, init?: RequestInit) => fetch(input, { ...init, cache: "no-store" }) },
    });
    const { data } = await sb
      .from("store_settings")
      .select("value")
      .eq("key", "latest_notification")
      .maybeSingle();

    return NextResponse.json({ notification: data?.value ?? null });
  } catch {
    return NextResponse.json({ notification: null });
  }
}
