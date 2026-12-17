import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

const PAID_STATUSES = new Set(["paid", "completed", "success", "settled", "confirmed"]);

async function checkFamGateway(orderId: string, apiKey: string) {
  const res = await fetch(
    `https://famgateway.in/api/verify-order.php?order_id=${encodeURIComponent(orderId)}`,
    {
      method: "GET",
      headers: { "X-Api-Key": apiKey },
      cache: "no-store",
    }
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false as const, status: res.status >= 400 ? res.status : 502, error: json.message || json.error || "Failed to verify order." };
  }
  const data = json.data ?? json;
  const rawStatus = String(
    data.payment_status ?? data.order_status ?? data.status ?? json.status ?? "pending"
  ).toLowerCase();
  const paid = PAID_STATUSES.has(rawStatus) && data.paid !== false;
  return { ok: true as const, paid, rawStatus, orderId: data.order_id ?? orderId, data };
}

export async function GET(req: Request) {
  const apiKey = process.env.FAMGATEWAY_API_KEY?.trim();
  if (!apiKey) return NextResponse.json({ error: "FamGateway API key is not configured." }, { status: 503 });
  const orderId = (new URL(req.url).searchParams.get("order_id") ?? "").trim();
  if (!orderId) return NextResponse.json({ error: "Missing order_id." }, { status: 400 });

  try {
    const chk = await checkFamGateway(orderId, apiKey);
    if (!chk.ok) return NextResponse.json({ error: chk.error }, { status: chk.status });
    return NextResponse.json({ paid: chk.paid, status: chk.rawStatus, order_id: chk.orderId, data: chk.data });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Verification request failed." }, { status: 502 });
  }
}

type VerifyBody = {
  order_id?: string;
  address?: Record<string, string>;
  subtotal?: number;
  discount?: number;
  delivery_fee?: number;
  total?: number;
  items?: { product_name: string; size?: string; color?: string; qty: number; price: number }[];
};

export async function POST(req: Request) {
  const apiKey = process.env.FAMGATEWAY_API_KEY?.trim();
  if (!apiKey) return NextResponse.json({ error: "FamGateway API key is not configured." }, { status: 503 });

  let body: VerifyBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const orderId = (body.order_id ?? "").trim();
  if (!orderId) return NextResponse.json({ error: "Missing order_id." }, { status: 400 });

  try {
    const chk = await checkFamGateway(orderId, apiKey);
    if (!chk.ok) return NextResponse.json({ error: chk.error }, { status: chk.status });
    if (!chk.paid) return NextResponse.json({ paid: false, status: chk.rawStatus, order_id: chk.orderId });

    const sb = supabaseServer();
    const { data: { user } } = await sb.auth.getUser();
    let orderNo: string | null = null;
    let saveError: string | null = null;

    if (user) {
      const addr = body.address ?? {};
      const line1 = [addr.house, addr.street, addr.area, addr.landmark].filter(Boolean).join(", ");
      const { data: rpcOrderNo, error: rpcErr } = await sb.rpc("place_paid_order", {
        p_payment_ref: orderId,
        p_customer_name: addr.name ?? null,
        p_phone: addr.phone ?? null,
        p_email: user.email ?? null,
        p_address: { ...addr, line1 },
        p_subtotal: Number(body.subtotal ?? 0),
        p_discount: Number(body.discount ?? 0),
        p_delivery_fee: Number(body.delivery_fee ?? 0),
        p_total: Number(body.total ?? 0),
        p_items: body.items ?? [],
      });
      if (rpcErr) saveError = rpcErr.message;
      else orderNo = (rpcOrderNo as string) ?? null;
    }

    return NextResponse.json({
      paid: true,
      status: chk.rawStatus,
      order_id: chk.orderId,
      order_no: orderNo,
      save_error: saveError,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Verification request failed." }, { status: 502 });
  }
}
