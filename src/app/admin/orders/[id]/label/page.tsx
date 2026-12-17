import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import BarcodeSvg from "@/components/admin/BarcodeSvg";
import PrintButton from "@/components/admin/PrintButton";
import { OrderRow, ItemRow, fmtDate, money } from "@/lib/orders";

export const dynamic = "force-dynamic";

export default async function PackingSlipPage({ params }: { params: { id: string } }) {
  const sb = supabaseServer();
  const o = ((await sb.from("orders").select("*").eq("id", params.id).maybeSingle()).data ?? null) as OrderRow | null;
  if (!o) notFound();
  const items = ((await sb.from("order_items").select("*").eq("order_id", o.id)).data ?? []) as ItemRow[];
  const a = o.address ?? {};
  const fullAddr = [a.line1 || [a.house, a.street, a.area, a.landmark].filter(Boolean).join(", "), a.city, a.state, a.pin, "India"]
    .filter(Boolean)
    .join(", ");

  const qrPayload = JSON.stringify({
    order_no: o.order_no,
    name: o.customer_name,
    phone: o.phone,
    pin: a.pin,
    total: o.total,
    payment: o.payment_status,
    items: items.map((i) => `${i.product_name} (${i.size || "-"}, x${i.qty})`),
  });
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(qrPayload)}`;

  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link href={`/admin/orders/${o.id}`} className="text-sm underline">
          &larr; Back to order
        </Link>
        <PrintButton label="Print Packing Slip" />
      </div>

      <div className="rounded-2xl border-2 border-ink bg-white p-6 text-sm text-ink print:rounded-none print:border print:p-4">
        {/* Header */}
        <div className="flex items-start justify-between border-b-2 border-ink pb-4">
          <div>
            <p className="font-display text-2xl font-extrabold tracking-tight">ZEVORA</p>
            <p className="text-xs text-ink/70">Order #{o.order_no} &middot; {fmtDate(o.created_at)}</p>
            {o.courier && <p className="mt-1 text-xs font-semibold">Courier: {o.courier} {o.awb ? `(${o.awb})` : ""}</p>}
          </div>
          <div className="text-right">
            <span className="inline-block rounded border-2 border-ink px-3 py-1 text-xs font-extrabold uppercase">
              {o.payment_status === "paid" ? "PREPAID" : o.payment_status}
            </span>
            <p className="mt-1 text-base font-bold">{money(o.total)}</p>
          </div>
        </div>

        {/* Address + QR */}
        <div className="grid grid-cols-[1fr_auto] gap-4 border-b-2 border-ink py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-ink/60">Deliver To</p>
            <p className="mt-1 text-base font-bold">{o.customer_name}</p>
            <p className="mt-0.5 text-xs leading-relaxed">{fullAddr}</p>
            <p className="mt-1 text-xs font-semibold">Phone: {o.phone}</p>
            {a.pin && <p className="mt-1 inline-block rounded bg-ink px-2 py-0.5 font-mono text-xs font-bold text-white">PIN: {a.pin}</p>}
          </div>
          <div className="flex flex-col items-center justify-center border-l border-ink/20 pl-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrUrl} alt={`QR for ${o.order_no}`} className="h-28 w-28" />
            <span className="mt-1 text-[10px] font-medium text-ink/60">Scan for order info</span>
          </div>
        </div>

        {/* Items */}
        <div className="border-b-2 border-ink py-4">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-ink/60">
            Items to Pack ({items.reduce((s, i) => s + i.qty, 0)})
          </p>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-ink/20 text-ink/60">
                <th className="py-1">Item</th>
                <th className="py-1">Size / Color</th>
                <th className="py-1 text-right">Qty</th>
                <th className="py-1 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {items.map((it) => (
                <tr key={it.id}>
                  <td className="py-1.5 font-medium">{it.product_name}</td>
                  <td className="py-1.5">{[it.size, it.color].filter(Boolean).join(" / ") || "-"}</td>
                  <td className="py-1.5 text-right font-semibold">{it.qty}</td>
                  <td className="py-1.5 text-right">{money(it.price * it.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Barcode */}
        <div className="flex flex-col items-center justify-center pt-4">
          <BarcodeSvg value={o.awb || o.order_no} />
        </div>
      </div>
    </section>
  );
}
