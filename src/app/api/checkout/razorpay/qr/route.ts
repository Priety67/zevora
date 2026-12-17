import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { data: { user } } = await supabaseServer().auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in to place your order." }, { status: 401 });
  }

  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    return NextResponse.json(
      { error: "Razorpay keys are not configured." },
      { status: 503 }
    );
  }

  let body: { amount?: number; name?: string; phone?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const amountInr = Number(body.amount ?? 0);
  if (!Number.isFinite(amountInr) || amountInr <= 0) {
    return NextResponse.json({ error: "Invalid order amount." }, { status: 400 });
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  try {
    const res = await fetch("https://api.razorpay.com/v1/payments/qr_codes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        type: "upi_qr",
        name: "Zevora Order",
        usage: "single_use",
        fixed_amount: true,
        payment_amount: Math.round(amountInr * 100),
        description: `Zevora Checkout - ${body.name || user.email || "Customer"}`,
        close_by: Math.floor(Date.now() / 1000) + 900,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data.error?.description || "Dynamic QR is not enabled on this Razorpay account." },
        { status: res.status }
      );
    }
    return NextResponse.json({
      qr_id: data.id,
      image_url: data.image_url,
      payment_amount: amountInr,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not generate Razorpay QR." },
      { status: 502 }
    );
  }
}

export async function PUT(req: Request) {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });

  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) return NextResponse.json({ error: "Razorpay keys missing." }, { status: 503 });

  let body: {
    qr_id?: string;
    address?: Record<string, string>;
    subtotal?: number;
    discount?: number;
    delivery_fee?: number;
    total?: number;
    items?: { product_name: string; size?: string; color?: string; qty: number; price: number }[];
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const qrId = body.qr_id?.trim();
  if (!qrId) return NextResponse.json({ error: "Missing qr_id." }, { status: 400 });

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  try {
    const res = await fetch(`https://api.razorpay.com/v1/payments/qr_codes/${encodeURIComponent(qrId)}/payments`, {
      headers: { Authorization: `Basic ${auth}` },
      cache: "no-store",
    });
    const data = await res.json();
    const payments = Array.isArray(data.items) ? data.items : [];
    const captured = payments.find((p: { status?: string }) => p.status === "captured");
    if (!captured) {
      return NextResponse.json({ paid: false });
    }

    const addr = body.address ?? {};
    const line1 = [addr.house, addr.street, addr.area, addr.landmark].filter(Boolean).join(", ");
    const { data: orderNo, error: rpcErr } = await sb.rpc("place_paid_order", {
      p_payment_ref: captured.id || qrId,
      p_customer_name: addr.name ?? null,
      p_phone: addr.phone ?? null,
      p_email: user.email ?? null,
      p_address: { ...addr, line1, razorpay_qr_id: qrId },
      p_subtotal: Number(body.subtotal ?? 0),
      p_discount: Number(body.discount ?? 0),
      p_delivery_fee: Number(body.delivery_fee ?? 0),
      p_total: Number(body.total ?? 0),
      p_items: body.items ?? [],
    });

    if (rpcErr) return NextResponse.json({ error: rpcErr.message }, { status: 500 });
    return NextResponse.json({ paid: true, order_no: orderNo ?? captured.id });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "QR check failed." }, { status: 502 });
  }
}
