import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { supabaseServer } from "@/lib/supabase/server";
import { sendOrderConfirmationEmail } from "@/lib/email";

export const runtime = "nodejs";

type VerifyBody = {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  address?: Record<string, string>;
  subtotal?: number;
  discount?: number;
  delivery_fee?: number;
  total?: number;
  items?: { product_name: string; size?: string; color?: string; qty: number; price: number }[];
};

export async function POST(req: Request) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret) {
    return NextResponse.json(
      { error: "Razorpay secret is not configured." },
      { status: 503 }
    );
  }

  let body: VerifyBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const orderId = body.razorpay_order_id?.trim() ?? "";
  const paymentId = body.razorpay_payment_id?.trim() ?? "";
  const signature = body.razorpay_signature?.trim() ?? "";
  if (!orderId || !paymentId || !signature) {
    return NextResponse.json({ error: "Missing Razorpay payment details." }, { status: 400 });
  }

  const expected = createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
  }

  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in to place your order." }, { status: 401 });
  }

  const addr = body.address ?? {};
  const line1 = [addr.house, addr.street, addr.area, addr.landmark].filter(Boolean).join(", ");
  const { data: orderNo, error: rpcErr } = await sb.rpc("place_paid_order", {
    p_payment_ref: paymentId,
    p_customer_name: addr.name ?? null,
    p_phone: addr.phone ?? null,
    p_email: user.email ?? null,
    p_address: { ...addr, line1, razorpay_order_id: orderId },
    p_subtotal: Number(body.subtotal ?? 0),
    p_discount: Number(body.discount ?? 0),
    p_delivery_fee: Number(body.delivery_fee ?? 0),
    p_total: Number(body.total ?? 0),
    p_items: body.items ?? [],
  });

  if (rpcErr) {
    return NextResponse.json({ error: rpcErr.message }, { status: 500 });
  }

  const finalOrderNo = (orderNo as string) ?? paymentId;
  if (user.email) {
    const fullAddr = [line1, addr.city, addr.state, addr.pin, "India"].filter(Boolean).join(", ");
    await sendOrderConfirmationEmail({
      to: user.email,
      orderNo: finalOrderNo,
      customerName: addr.name,
      items: body.items ?? [],
      subtotal: Number(body.subtotal ?? 0),
      discount: Number(body.discount ?? 0),
      deliveryFee: Number(body.delivery_fee ?? 0),
      total: Number(body.total ?? 0),
      addressText: fullAddr,
    });
  }

  return NextResponse.json({ paid: true, order_no: finalOrderNo });
}
