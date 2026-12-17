import { NextResponse } from "next/server";

export const runtime = "nodejs";

const PAID_STATUSES = new Set(["paid", "completed", "success", "settled", "confirmed"]);

export async function GET(req: Request) {
  const apiKey = process.env.FAMGATEWAY_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "FamGateway API key is not configured." },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(req.url);
  const orderId = (searchParams.get("order_id") ?? "").trim();
  if (!orderId) {
    return NextResponse.json({ error: "Missing order_id." }, { status: 400 });
  }

  try {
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
      return NextResponse.json(
        { error: json.message || json.error || "Failed to verify order." },
        { status: res.status >= 400 ? res.status : 502 }
      );
    }

    const data = json.data ?? json;
    const rawStatus = String(
      data.payment_status ?? data.order_status ?? data.status ?? json.status ?? "pending"
    ).toLowerCase();
    const paid = PAID_STATUSES.has(rawStatus) && data.paid !== false;

    return NextResponse.json({
      paid,
      status: rawStatus,
      order_id: data.order_id ?? orderId,
      data,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification request failed." },
      { status: 502 }
    );
  }
}
