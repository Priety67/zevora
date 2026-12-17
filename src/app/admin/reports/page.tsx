"use client";
import { useEffect, useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { OrderRow, IST, money } from "@/lib/orders";

type Period = "daily" | "weekly" | "monthly";

function todayIst() {
  return new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
}

export default function AdminReportsPage() {
  const [period, setPeriod] = useState<Period>("daily");
  const [refDate, setRefDate] = useState(todayIst);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabaseBrowser()
      .from("orders")
      .select("*")
      .eq("is_test", false)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setOrders((data as OrderRow[]) ?? []);
        setLoading(false);
      });
  }, []);

  const range = useMemo(() => {
    const d = new Date(`${refDate}T00:00:00Z`);
    if (period === "daily") {
      return { start: refDate, end: refDate, label: refDate };
    }
    if (period === "weekly") {
      const end = refDate;
      const s = new Date(d);
      s.setUTCDate(s.getUTCDate() - 6);
      const start = s.toISOString().slice(0, 10);
      return { start, end, label: `${start} to ${end}` };
    }
    const ym = refDate.slice(0, 7);
    return { start: `${ym}-01`, end: `${ym}-31`, label: ym };
  }, [period, refDate]);

  const filtered = useMemo(
    () =>
      orders.filter((o) => {
        const ymd = IST(o.created_at);
        return ymd >= range.start && ymd <= range.end;
      }),
    [orders, range]
  );

  const stats = useMemo(() => {
    const paid = filtered.filter((o) => o.payment_status === "paid" && o.status !== "cancelled" && o.status !== "returned");
    const cancelled = filtered.filter((o) => o.status === "cancelled" || o.status === "returned");
    const gross = paid.reduce((s, o) => s + Number(o.subtotal), 0);
    const discount = paid.reduce((s, o) => s + Number(o.discount), 0);
    const delivery = paid.reduce((s, o) => s + Number(o.delivery_fee), 0);
    const netTotal = paid.reduce((s, o) => s + Number(o.total), 0);
    // Standard Indian apparel GST estimate (5% inclusive on taxable apparel value <= 1000 / summary reference)
    const taxableBase = Math.round((netTotal / 1.05) * 100) / 100;
    const gst5 = Math.round((netTotal - taxableBase) * 100) / 100;
    return {
      totalCount: filtered.length,
      paidCount: paid.length,
      cancelledCount: cancelled.length,
      gross,
      discount,
      delivery,
      netTotal,
      taxableBase,
      gst5,
    };
  }, [filtered]);

  const downloadCsv = () => {
    const headers = [
      "Order No",
      "Date (IST)",
      "Customer Name",
      "Phone",
      "State",
      "Status",
      "Payment Status",
      "Subtotal",
      "Discount",
      "Delivery Fee",
      "Total",
    ];
    const rows = filtered.map((o) => [
      o.order_no,
      IST(o.created_at),
      (o.customer_name ?? "").replace(/,/g, " "),
      o.phone ?? "",
      (o.address?.state ?? "").replace(/,/g, " "),
      o.status,
      o.payment_status,
      o.subtotal,
      o.discount,
      o.delivery_fee,
      o.total,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `zevora-${period}-report-${range.label}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="font-display text-3xl font-bold">CA &amp; Tax Reports</h1>
          <p className="mt-1 text-xs text-ink/60">Daily, Weekly, and Monthly sales &amp; GST summary for accounting.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={downloadCsv} className="btn-ghost gap-2 text-xs">
            <Download className="h-4 w-4" /> Download CSV
          </button>
          <button type="button" onClick={() => window.print()} className="btn gap-2 text-xs">
            <Printer className="h-4 w-4" /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Period selector */}
      <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-white p-4 print:hidden">
        {(["daily", "weekly", "monthly"] as Period[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            className={`rounded-full px-4 py-2 text-xs font-semibold capitalize ${
              period === p ? "bg-ink text-white" : "bg-fog text-ink/70 hover:text-ink"
            }`}
          >
            {p}
          </button>
        ))}
        <input
          type={period === "monthly" ? "month" : "date"}
          className="field !w-auto !py-2 text-xs"
          value={period === "monthly" ? refDate.slice(0, 7) : refDate}
          onChange={(e) =>
            setRefDate(period === "monthly" ? `${e.target.value}-01` : e.target.value)
          }
        />
      </div>

      {/* Printable Header */}
      <div className="hidden print:block">
        <h2 className="font-display text-2xl font-bold">ZEVORA — {period.toUpperCase()} SALES &amp; TAX REPORT</h2>
        <p className="text-xs text-ink/70">Period: {range.label}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-2xl bg-white p-4">
          <p className="text-xs text-ink/60">Total / Paid Orders</p>
          <p className="mt-1 font-display text-2xl font-bold">{stats.totalCount} / {stats.paidCount}</p>
          <p className="text-[11px] text-ink/50">Cancelled/Returned: {stats.cancelledCount}</p>
        </div>
        <div className="rounded-2xl bg-white p-4">
          <p className="text-xs text-ink/60">Gross Subtotal</p>
          <p className="mt-1 font-display text-2xl font-bold">{money(stats.gross)}</p>
          <p className="text-[11px] text-ink/50">Discounts: -{money(stats.discount)}</p>
        </div>
        <div className="rounded-2xl bg-white p-4">
          <p className="text-xs text-ink/60">Net Collected (incl. Delivery)</p>
          <p className="mt-1 font-display text-2xl font-bold">{money(stats.netTotal)}</p>
          <p className="text-[11px] text-ink/50">Delivery fees: {money(stats.delivery)}</p>
        </div>
        <div className="rounded-2xl bg-white p-4">
          <p className="text-xs text-ink/60">Taxable Value &amp; Est. GST (5%)</p>
          <p className="mt-1 font-display text-lg font-bold">{money(stats.taxableBase)}</p>
          <p className="text-[11px] text-emerald-700">Est. 5% GST: {money(stats.gst5)}</p>
        </div>
      </div>

      {/* Detailed Order Table (multi-page print ready) */}
      <div className="overflow-x-auto rounded-3xl bg-white p-5">
        <h2 className="mb-4 font-display text-lg font-bold">Order Ledger ({range.label})</h2>
        {loading ? (
          <p className="text-sm text-ink/60">Loading orders...</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-ink/60">No orders in this period.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-ink/15 text-ink/60">
                <th className="py-2 pr-3">Order No</th>
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Customer</th>
                <th className="py-2 pr-3">State</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3 text-right">Subtotal</th>
                <th className="py-2 pr-3 text-right">Disc.</th>
                <th className="py-2 pr-3 text-right">Deliv.</th>
                <th className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td className="py-2 pr-3 font-semibold">{o.order_no}</td>
                  <td className="py-2 pr-3">{IST(o.created_at)}</td>
                  <td className="py-2 pr-3">{o.customer_name || "-"}</td>
                  <td className="py-2 pr-3">{o.address?.state || "-"}</td>
                  <td className="py-2 pr-3 capitalize">{o.status} ({o.payment_status})</td>
                  <td className="py-2 pr-3 text-right">{money(o.subtotal)}</td>
                  <td className="py-2 pr-3 text-right">{money(o.discount)}</td>
                  <td className="py-2 pr-3 text-right">{money(o.delivery_fee)}</td>
                  <td className="py-2 text-right font-semibold">{money(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
