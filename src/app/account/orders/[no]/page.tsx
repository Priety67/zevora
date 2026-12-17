import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import LoginPrompt from "@/components/LoginPrompt";
import OrderTimeline from "@/components/OrderTimeline";
import ReturnRequest from "@/components/ReturnRequest";
import { brand } from "@/config/brand";
import { OrderRow, ItemRow, EventRow, STATUS_LABEL, chipClass, fmtDate, money } from "@/lib/orders";
export const dynamic = "force-dynamic";
export const metadata = { title: "Order details" };
export default async function OrderPage({ params }: { params: { no: string } }) {
  let user: { id: string } | null = null; let o: OrderRow | null = null; let items: ItemRow[] = []; let events: EventRow[] = []; let returnStatus = "";
  try {
    const sb = supabaseServer(); user = (await sb.auth.getUser()).data.user;
    if (user) {
      o = ((await sb.from("orders").select("*").eq("order_no", params.no.toUpperCase()).eq("user_id", user.id).maybeSingle()).data ?? null) as OrderRow | null;
      if (o) {
        items = ((await sb.from("order_items").select("*").eq("order_id", o.id)).data ?? []) as ItemRow[];
        events = ((await sb.from("order_events").select("*").eq("order_id", o.id).eq("customer_visible", true).order("created_at", { ascending: false })).data ?? []) as EventRow[];
        returnStatus = (await sb.from("return_requests").select("status").eq("order_id", o.id).order("created_at", { ascending: false }).limit(1)).data?.[0]?.status ?? "";
      }
    }
  } catch { o = null; }
  if (!user) return <LoginPrompt text="Please log in to see this order." />;
  if (!o) return <section className="mx-auto max-w-md px-4 py-20 text-center"><p>We could not find that order in your account.</p><Link href="/account/orders" className="btn mt-6">My orders</Link></section>;
  const delivered = events.find((e) => e.status === "delivered");
  const canReturn = o.status === "delivered" && !returnStatus && (!delivered || (Date.now() - new Date(delivered.created_at).getTime()) / 86400000 <= brand.policy.returnDays);
  const a = o.address ?? {};
  return (
    <section className="mx-auto max-w-3xl px-4 py-12 md:px-8">
      <p className="text-sm"><Link href="/account/orders" className="underline">My orders</Link></p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-4xl font-bold tracking-tight">{o.order_no}</h1><span className={`rounded-full px-3 py-1 text-sm font-medium ${chipClass(o.status)}`}>{STATUS_LABEL[o.status] ?? o.status}</span></div>
      <p className="mt-1 text-sm text-ink/60">Placed {fmtDate(o.created_at)}</p>

      {(o.courier || o.awb) && (
        <div className="mt-6 rounded-3xl bg-white p-6 text-sm">
          <p><b>Courier:</b> {o.courier ?? "-"} &nbsp; <b>Tracking no:</b> {o.awb ?? "-"}</p>
          {o.expected_delivery && <p className="mt-1"><b>Expected delivery:</b> {new Date(o.expected_delivery).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>}
          {o.tracking_url && <p className="mt-2"><a href={o.tracking_url} target="_blank" rel="noopener noreferrer" className="underline">Track on the courier website</a></p>}
        </div>
      )}

      <div className="mt-6 rounded-3xl bg-white p-6"><h2 className="font-display text-xl font-bold">Tracking</h2><div className="mt-5"><OrderTimeline events={events} /></div></div>

      <div className="mt-6 rounded-3xl bg-white p-6 text-sm">
        <h2 className="font-display text-xl font-bold">Items</h2>
        <ul className="mt-3 divide-y divide-ink/10">{items.map((it) => (<li key={it.id} className="flex justify-between py-3"><span>{it.product_name}<span className="block text-ink/60">{[it.color, it.size && `Size ${it.size}`, `Qty ${it.qty}`].filter(Boolean).join(", ")}</span></span><span>{money(it.price * it.qty)}</span></li>))}</ul>
        <dl className="mt-3 space-y-1 border-t border-ink/10 pt-3">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(o.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Discount</dt><dd>- {money(o.discount)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{Number(o.delivery_fee) === 0 ? "Free" : money(o.delivery_fee)}</dd></div>
          <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{money(o.total)}</dd></div>
        </dl>
      </div>

      <div className="mt-6 rounded-3xl bg-white p-6 text-sm"><h2 className="font-display text-xl font-bold">Delivery address</h2>
        <p className="mt-2 text-ink/80">{[a.name, a.line1, a.city, a.state, a.pin].filter(Boolean).join(", ")}</p>{a.phone && <p className="text-ink/60">{a.phone}</p>}</div>

      {returnStatus && <p className="mt-6 rounded-2xl bg-white p-4 text-sm">Return request status: <b>{returnStatus}</b></p>}
      {canReturn && <ReturnRequest orderId={o.id} userId={user.id} />}
    </section>
  );
}
