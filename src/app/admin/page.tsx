import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { IST, money, dayStart, dayEnd, addDays, isYmd } from "@/lib/orders";
import { Spark, Donut, BarLine, HBars } from "@/components/admin/charts";
export const dynamic = "force-dynamic";
type R = { status: string; total: number | string; created_at: string; courier?: string | null };
const salesOf = (rows: R[]) => rows.filter((r) => r.status !== "cancelled").reduce((a, r) => a + Number(r.total), 0);
const pct = (cur: number, prev: number) => (prev > 0 ? ((cur - prev) / prev) * 100 : null);
const Delta = ({ v }: { v: number | null }) => v === null ? <span className="text-xs text-ink/40">no previous data</span> : <span className={`text-xs font-medium ${v >= 0 ? "text-emerald-600" : "text-red-600"}`}>{v >= 0 ? "+" : ""}{v.toFixed(1)}% vs previous period</span>;
const Kpi = ({ t, v, sub, spark, color }: { t: string; v: string | number; sub?: React.ReactNode; spark?: number[]; color?: string }) => (
  <div className="rounded-3xl bg-white p-5"><p className="text-sm text-ink/60">{t}</p><p className="mt-1 font-display text-3xl font-bold">{v}</p><div className="mt-1 min-h-4 text-xs text-ink/60">{sub}</div>{spark && <div className="mt-2"><Spark values={spark} color={color} /></div>}</div>
);
const Panel = ({ t, children }: { t: string; children: React.ReactNode }) => <div className="rounded-3xl bg-white p-5"><h2 className="font-display text-xl font-bold">{t}</h2><div className="mt-4">{children}</div></div>;

export default async function Admin({ searchParams }: { searchParams: { from?: string; to?: string } }) {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const roles = (await sb.from("user_roles").select("role")).data ?? [];
  const today = IST(new Date().toISOString()); const monthFirst = today.slice(0, 8) + "01";
  const from = isYmd(searchParams.from) ? searchParams.from! : monthFirst; const to = isYmd(searchParams.to) ? searchParams.to! : today;
  const len = Math.max(1, Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1);
  const prevFrom = addDays(from, -len), prevTo = addDays(from, -1);
  let [yy, mm] = today.slice(0, 7).split("-").map(Number); const mkeys: string[] = [];
  for (let i = 0; i < 6; i++) { mkeys.unshift(`${yy}-${String(mm).padStart(2, "0")}`); mm--; if (mm === 0) { mm = 12; yy--; } }
  const [total, range, prev, rets, months, prods, live] = await Promise.all([
    sb.from("orders").select("*", { count: "exact", head: true }),
    sb.from("orders").select("status,total,created_at,courier").gte("created_at", dayStart(from)).lte("created_at", dayEnd(to)).limit(5000),
    sb.from("orders").select("status,total,created_at").gte("created_at", dayStart(prevFrom)).lte("created_at", dayEnd(prevTo)).limit(5000),
    sb.from("return_requests").select("*", { count: "exact", head: true }).gte("created_at", dayStart(from)).lte("created_at", dayEnd(to)),
    sb.from("orders").select("status,total,created_at").gte("created_at", dayStart(`${mkeys[0]}-01`)).limit(8000),
    sb.from("products").select("*", { count: "exact", head: true }),
    sb.from("products").select("*", { count: "exact", head: true }).eq("published", true),
  ]);
  const rows = (range.data ?? []) as R[]; const prow = (prev.data ?? []) as R[]; const mrows = (months.data ?? []) as R[];

  // buckets for the main chart: days (up to 62 days), otherwise months
  const useMonth = len > 62; const keyOf = (iso: string) => (useMonth ? IST(iso).slice(0, 7) : IST(iso));
  const keys: string[] = [];
  if (!useMonth) { for (let i = 0; i < len; i++) keys.push(addDays(from, i)); }
  else { let [y, m] = from.slice(0, 7).split("-").map(Number); const end = to.slice(0, 7); for (;;) { const key = `${y}-${String(m).padStart(2, "0")}`; if (key > end) break; keys.push(key); m++; if (m === 13) { m = 1; y++; } } }
  const agg = new Map(keys.map((x) => [x, { n: 0, s: 0 }]));
  rows.forEach((r) => { const a = agg.get(keyOf(r.created_at)); if (a) { a.n++; if (r.status !== "cancelled") a.s += Number(r.total); } });
  const series = keys.map((x) => agg.get(x)!);
  const mAgg = new Map(mkeys.map((x) => [x, { n: 0, s: 0 }]));
  mrows.forEach((r) => { const a = mAgg.get(IST(r.created_at).slice(0, 7)); if (a) { a.n++; if (r.status !== "cancelled") a.s += Number(r.total); } });

  const count = (f: (s: string) => boolean) => rows.filter((r) => f(r.status)).length;
  const delivered = count((s) => s === "delivered"), cancelled = count((s) => s === "cancelled"), returned = count((s) => s === "returned");
  const progress = count((s) => !["delivered", "cancelled", "returned"].includes(s));
  const sales = salesOf(rows), todayN = mrows.filter((r) => IST(r.created_at) === today).length;
  const couriers = new Map<string, number>(); rows.forEach((r) => { if (r.courier) couriers.set(r.courier, (couriers.get(r.courier) ?? 0) + 1); });
  const quick = [["Today", today, today], ["Last 7 days", addDays(today, -6), today], ["Last 30 days", addDays(today, -29), today], ["This month", monthFirst, today]];
  const tableRows = Array.from(agg.entries()).filter(([, v]) => v.n > 0).reverse();

  return (
    <section>
      <h1 className="font-display text-4xl font-bold tracking-tight">Dashboard</h1>
      <p className="mt-2 text-sm text-ink/60">Signed in as {user?.email}. Role: {roles.map((r) => r.role).join(", ")}</p>
      <form method="get" className="mt-6 flex flex-wrap items-end gap-3 text-sm">
        <label>From<input type="date" name="from" defaultValue={from} className="field mt-1 !w-40" /></label>
        <label>To<input type="date" name="to" defaultValue={to} className="field mt-1 !w-40" /></label>
        <button className="btn !py-2.5">Apply</button>
        {quick.map(([l, f, t]) => <Link key={l} href={`/admin?from=${f}&to=${t}`} className="btn-ghost !px-4 !py-2.5">{l}</Link>)}
      </form>
      <p className="mt-2 text-xs text-ink/50">Showing {from} to {to} (India time).</p>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi t="Orders in range" v={rows.length} sub={<Delta v={pct(rows.length, prow.length)} />} spark={series.map((x) => x.n)} color="#F2B84B" />
        <Kpi t="Sales in range" v={money(sales)} sub={rows.length ? <span>Avg order {money(Math.round(sales / Math.max(1, rows.filter((r) => r.status !== "cancelled").length)))}</span> : <Delta v={pct(sales, salesOf(prow))} />} spark={series.map((x) => x.s)} color="#1F6FB2" />
        <Kpi t="Orders today" v={todayN} /><Kpi t="All-time orders" v={total.count ?? 0} />
        <Kpi t="Delivered" v={delivered} /><Kpi t="In progress" v={progress} />
        <Kpi t="Cancelled" v={cancelled} /><Kpi t="Return requests" v={rets.count ?? 0} sub={returned ? <span>{returned} orders returned</span> : undefined} />
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Panel t="Order status"><Donut parts={[{ label: "Delivered", value: delivered, color: "#16A34A" }, { label: "In progress", value: progress, color: "#1F6FB2" }, { label: "Cancelled", value: cancelled, color: "#DC2626" }, { label: "Returned", value: returned, color: "#F59E0B" }]} /></Panel>
        <Panel t="Orders by courier"><HBars rows={Array.from(couriers.entries()).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value)} /></Panel>
      </div>

      <div className="mt-5"><Panel t={useMonth ? "Orders and sales by month" : "Daily orders and sales"}>
        <BarLine labels={keys.map((x) => (useMonth ? x : x.slice(5)))} bars={series.map((x) => x.n)} line={series.map((x) => x.s)} barName="Orders" lineName="Sales (Rs.)" /></Panel></div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Panel t="Monthly orders"><BarLine labels={mkeys} bars={mkeys.map((x) => mAgg.get(x)!.n)} line={mkeys.map((x) => mAgg.get(x)!.s)} barName="Orders" lineName="Sales (Rs.)" /></Panel>
        <Panel t="Monthly table"><table className="w-full text-sm"><thead><tr className="text-left text-ink/60"><th className="py-1">Month</th><th>Orders</th><th className="text-right">Sales</th></tr></thead>
          <tbody>{[...mkeys].reverse().map((x) => <tr key={x} className="border-t border-ink/10"><td className="py-2">{x}</td><td>{mAgg.get(x)!.n}</td><td className="text-right">{money(mAgg.get(x)!.s)}</td></tr>)}</tbody></table>
          <p className="mt-3 text-xs text-ink/50">Sales exclude cancelled orders.</p></Panel>
      </div>

      <div className="mt-5"><Panel t={useMonth ? "Orders by month (range)" : "Daily orders"}>
        <div className="max-h-80 overflow-auto"><table className="w-full text-sm"><thead><tr className="text-left text-ink/60"><th className="py-1">{useMonth ? "Month" : "Date"}</th><th>Orders</th><th className="text-right">Sales</th></tr></thead>
          <tbody>{tableRows.map(([d, v]) => <tr key={d} className="border-t border-ink/10"><td className="py-2">{d}</td><td>{v.n}</td><td className="text-right">{money(v.s)}</td></tr>)}</tbody></table>
          {tableRows.length === 0 && <p className="py-4 text-sm text-ink/60">No orders in this range.</p>}</div></Panel></div>

      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4"><Kpi t="Products" v={prods.count ?? 0} /><Kpi t="Published" v={live.count ?? 0} /></div>
      <p className="mt-6 text-sm"><Link href="/admin/orders" className="underline">Open orders</Link> &middot; <Link href="/admin/returns" className="underline">Open returns</Link></p>
    </section>
  );
}
