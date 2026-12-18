import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { fetchProducts } from "@/lib/catalog";
import { brand } from "@/config/brand";
import { calcDeliveryFee } from "@/lib/data";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in to place your order." }, { status: 401 });
  }

  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    return NextResponse.json(
      { error: "Razorpay keys are not configured yet (set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET)." },
      { status: 503 }
    );
  }

  let body: { amount?: number; lines?: { slug: string; qty: number }[]; couponCode?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Recompute total server-side from catalog + coupons to prevent price tampering
  let amountInr = Number(body.amount ?? 0);
  const products = await fetchProducts();
  const isCatalogFromDb = products.length > 0 && Array.isArray(body.lines) && body.lines.length > 0;
  if (isCatalogFromDb && body.lines) {
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    const matched = body.lines
      .map((l) => ({ p: bySlug.get(l.slug), qty: Math.max(1, Math.floor(Number(l.qty) || 0)) }))
      .filter((x): x is { p: NonNullable<typeof x.p>; qty: number } => Boolean(x.p));
    const sub = matched.reduce((sum, x) => sum + x.p.price * x.qty, 0);
    if (sub > 0) {
      const fee = calcDeliveryFee(matched, sub, brand.delivery);
      let couponOff = 0;
      const code = body.couponCode?.trim().toUpperCase();
      if (code) {
        const { data: cp } = await sb
          .from("coupons")
          .select("discount_type,discount_value,min_order,active")
          .eq("code", code)
          .eq("active", true)
          .maybeSingle();
        if (cp && sub >= Number(cp.min_order ?? 0)) {
          couponOff =
            cp.discount_type === "percent"
              ? Math.round((sub * Number(cp.discount_value)) / 100)
              : Number(cp.discount_value);
          couponOff = Math.min(sub, Math.max(0, couponOff));
        }
      }
      amountInr = Math.max(1, sub - couponOff + fee);
    }
  }

  if (!Number.isFinite(amountInr) || amountInr <= 0) {
    return NextResponse.json({ error: "Invalid order amount." }, { status: 400 });
  }

  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        amount: Math.round(amountInr * 100),
        currency: "INR",
        receipt: `zv_${Date.now()}`,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json({ error: data.error?.description || "Razorpay order creation failed." }, { status: res.status });
    }
    return NextResponse.json({ order_id: data.id, amount: data.amount, currency: data.currency, key_id: keyId });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Could not reach Razorpay." }, { status: 502 });
  }
}
