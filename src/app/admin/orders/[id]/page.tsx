import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import OrderTimeline from "@/components/OrderTimeline";
import OrderPanel from "@/components/admin/OrderPanel";
import EventDelete from "@/components/admin/EventDelete";
import { OrderRow, ItemRow, EventRow, STATUS_LABEL, chipClass, fmtDate, money } from "@/lib/orders";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: { id: string } }) {
  const sb = supabaseServer();
  const o = ((await sb.from("orders").select("*").eq("id", params.id).maybeSingle()).data ?? null) as OrderRow | null;
  if (!o) notFound();
  const items = ((await sb.from("order_items").select("*").eq("order_id", o.id)).data ?? []) as ItemRow[];
  const events = ((await sb.from("order_events").select("*").eq("order_id", o.id).order("created_at", { ascending: false })).data ?? []) as EventRow[];
  const a = o.address ?? {};
  const actions = Object.fromEntries(events.map((e) => [e.id, <EventDelete key={e.id} id={e.id} />]));
  return (
    <section className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm"><Link href="/admin/orders" className="underline">All orders</Link></p>
        <Link href={`/admin/orders/${o.id}/label`} className="btn !py-2 text-xs">
          Print Packing Slip (QR &amp; Barcode)
        </Link>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3"><h1 className="font-display text-3xl font-bold">{o.order_no}</h1><span className={`rounded-full px-3 py-1 text-sm font-medium ${chipClass(o.status)}`}>{STATUS_LABEL[o.status]}</span>{o.is_test && <span className="rounded bg-ink/10 px-2 py-1 text-xs">TEST</span>}</div>
      <p className="mt-1 text-sm text-ink/60">{fmtDate(o.created_at)} &middot; payment {o.payment_status}</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 text-sm"><h2 className="font-display text-xl font-bold">Customer</h2>
          <p className="mt-2">{o.customer_name}</p><p className="text-ink/60">{o.phone} &middot; {o.email}</p>
          <p className="mt-3 text-ink/80">{[a.line1, a.city, a.state, a.pin].filter(Boolean).join(", ")}</p></div>
        <div className="rounded-3xl bg-white p-6 text-sm"><h2 className="font-display text-xl font-bold">Items</h2>
          <ul className="mt-2 divide-y divide-ink/10">{items.map((it) => <li key={it.id} className="flex justify-between py-2"><span>{it.product_name}<span className="block text-ink/60">{[it.color, it.size && `Size ${it.size}`, `Qty ${it.qty}`].filter(Boolean).join(", ")}</span></span><span>{money(it.price * it.qty)}</span></li>)}</ul>
          <div className="mt-2 flex justify-between border-t border-ink/10 pt-2 font-semibold"><span>Total (discount {money(o.discount)}, delivery {money(o.delivery_fee)})</span><span>{money(o.total)}</span></div></div>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <OrderPanel o={{ id: o.id, status: o.status, courier: o.courier ?? "", awb: o.awb ?? "", tracking_url: o.tracking_url ?? "", expected_delivery: o.expected_delivery ?? "" }} />
        <div className="h-fit rounded-3xl bg-white p-6"><h2 className="font-display text-xl font-bold">Timeline</h2><div className="mt-5"><OrderTimeline events={events} showPrivate actions={actions} /></div></div>
      </div>
    </section>
  );
}
