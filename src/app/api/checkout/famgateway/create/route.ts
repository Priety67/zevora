import { NextResponse } from "next/server";
import { fetchProducts } from "@/lib/catalog";
import { brand } from "@/config/brand";
import { calcDeliveryFee } from "@/lib/data";
import { supabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

type CartLine = { slug: string; qty: number };
type CreateBody = {
  amount?: number;
  lines?: CartLine[];
  address?: Record<string, string>;
  couponCode?: string;
};

export async function POST(req: Request) {
  const { data: { user } } = await supabaseServer().auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please log in to place your order." },
      { status: 401 }
    );
  }

  const apiKey = process.env.FAMGATEWAY_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "FamGateway API key is not configured (set FAMGATEWAY_API_KEY)." },
      { status: 503 }
    );
  }

  let body: CreateBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const addr = body.address ?? {};
  const customerName = (addr.name ?? "").trim();
  const customerPhone = (addr.phone ?? "").trim();
  if (!customerName || !customerPhone) {
    return NextResponse.json(
      { error: "Full name and mobile number are required." },
      { status: 400 }
    );
  }

  // Recompute total from catalog when products are available in Supabase to prevent tampering
  let payableAmount = Number(body.amount ?? 0);
  const products = await fetchProducts();
  if (products.length > 0 && Array.isArray(body.lines) && body.lines.length > 0) {
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    const matched = body.lines
      .map((line) => ({ p: bySlug.get(line.slug), qty: Math.max(1, Math.floor(Number(line.qty) || 0)) }))
      .filter((x): x is { p: NonNullable<typeof x.p>; qty: number } => Boolean(x.p));
    const sub = matched.reduce((sum, x) => sum + x.p.price * x.qty, 0);
    if (sub > 0) {
      const fee = calcDeliveryFee(matched, sub, brand.delivery);
      let couponOff = 0;
      const code = body.couponCode?.trim().toUpperCase();
      if (code) {
        const { data: cp } = await supabaseServer()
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
      payableAmount = Math.max(1, sub - couponOff + fee);
    }
  }

  if (!Number.isFinite(payableAmount) || payableAmount <= 0) {
    return NextResponse.json({ error: "Order amount must be greater than 0." }, { status: 400 });
  }

  const origin =
    req.headers.get("origin") ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    brand.site;

  try {
    const res = await fetch("https://famgateway.in/api/create-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": apiKey,
      },
      body: JSON.stringify({
        amount: Number(payableAmount.toFixed(2)),
        customer_name: customerName,
        customer_phone: customerPhone,
        redirect_url: `${origin.replace(/\/$/, "")}/checkout?status=returned`,
      }),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.status === "error") {
      return NextResponse.json(
        { error: json.message || json.error || "Failed to create FamGateway order." },
        { status: res.status >= 400 ? res.status : 502 }
      );
    }

    const data = json.data ?? json;
    return NextResponse.json({
      order_id: data.order_id,
      payable_amount: data.payable_amount ?? payableAmount,
      checkout_url: data.checkout_url ?? data.payment_url ?? "",
      upi_intent: data.upi_intent ?? "",
      qr_url: data.qr_url ?? "",
      expires_at: data.expires_at ?? null,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not reach FamGateway." },
      { status: 502 }
    );
  }
}
