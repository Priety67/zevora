import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import AddTestOrder from "@/components/admin/AddTestOrder";
import { ALL_STATUSES, STATUS_LABEL, chipClass, fmtDate, money, dayStart, dayEnd, isYmd } from "@/lib/orders";
export const dynamic = "force-dynamic";
type Row = { id: string; order_no: string; status: string; total: number; customer_name: string | null; created_at: string; is_test: boolean };
export default async function Orders({ searchParams }: { searchParams: { status?: string; from?: string; to?: string; q?: string } }) {
  const sb = supabaseServer();
  let query = sb.from("orders").select("id,order_no,status,total,customer_name,created_at,is_test").order("created_at", { ascending: false }).limit(300);
  if (searchParams.status && ALL_STATUSES.includes(searchParams.status)) query = query.eq("status", searchParams.status);
  if (isYmd(searchParams.from)) query = query.gte("created_at", dayStart(searchParams.from!));
  if (isYmd(searchParams.to)) query = query.lte("created_at", dayEnd(searchParams.to!));
  if (searchParams.q) query = query.ilike("order_no", `%${searchParams.q.replace(/[%,]/g, "")}%`);
  const { data, error } = await query; const rows = (data ?? []) as Row[];
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-3xl font-bold">Orders</h1><AddTestOrder /></div>
      <form className="mt-4 flex flex-wrap items-end gap-3 text-sm" method="get">
        <label>Order no<input name="q" defaultValue={searchParams.q ?? ""} className="field mt-1 !w-36" placeholder="ZV-1001" /></label>
        <label>Status<select name="status" defaultValue={searchParams.status ?? ""} className="field mt-1 !w-44"><option value="">All</option>{ALL_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select></label>
        <label>From<input type="date" name="from" defaultValue={searchParams.from ?? ""} className="field mt-1 !w-40" /></label>
        <label>To<input type="date" name="to" defaultValue={searchParams.to ?? ""} className="field mt-1 !w-40" /></label>
        <button className="btn !py-2.5">Filter</button><Link href="/admin/orders" className="btn-ghost !py-2.5">Clear</Link>
      </form>
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error.message}. Did you run 05_orders.sql?</p>}
      <p className="mt-4 text-sm text-ink/60">{rows.length} orders</p>
      <ul className="mt-2 divide-y divide-ink/10 rounded-3xl bg-white">
        {rows.map((o) => (
          <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm hover:bg-fog">
            <span><b>{o.order_no}</b>{o.is_test && <span className="ml-2 rounded bg-ink/10 px-1.5 py-0.5 text-[10px]">TEST</span>}<span className="block text-ink/60">{o.customer_name} &middot; {fmtDate(o.created_at)}</span></span>
            <span className="text-right"><span className={`rounded-full px-3 py-1 text-xs font-medium ${chipClass(o.status)}`}>{STATUS_LABEL[o.status]}</span><span className="mt-1 block font-semibold">{money(o.total)}</span></span>
          </Link></li>
        ))}
      </ul>
    </section>
  );
}
