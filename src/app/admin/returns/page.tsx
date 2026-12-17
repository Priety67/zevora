import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import ReturnActions from "@/components/admin/ReturnActions";
import { fmtDate, money } from "@/lib/orders";
export const dynamic = "force-dynamic";
type R = { id: string; reason: string | null; status: string; created_at: string; orders: { id: string; order_no: string; total: number } | null };
export default async function Returns() {
  const { data, error } = await supabaseServer().from("return_requests").select("id,reason,status,created_at,orders(id,order_no,total)").order("created_at", { ascending: false }).limit(200);
  const rows = (data ?? []) as unknown as R[];
  return (
    <section>
      <h1 className="font-display text-3xl font-bold">Returns</h1>
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error.message}</p>}
      {rows.length === 0 && <p className="mt-8 text-ink/60">No return requests.</p>}
      <ul className="mt-6 divide-y divide-ink/10 rounded-3xl bg-white">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <span>{r.orders ? <Link href={`/admin/orders/${r.orders.id}`} className="font-semibold underline">{r.orders.order_no}</Link> : "Order"} <span className="text-ink/60">{r.orders && money(r.orders.total)}</span><span className="block text-ink/60">{r.reason} &middot; {fmtDate(r.created_at)}</span></span>
            <ReturnActions id={r.id} status={r.status} />
          </li>
        ))}
      </ul>
    </section>
  );
}
