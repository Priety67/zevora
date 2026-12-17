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
      { error: "Razorpay keys are not configured yet (set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET)." },
      { status: 503 }
    );
  }

  let body: { amount?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const amountInr = Number(body.amount ?? 0);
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
