"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Package, Search } from "lucide-react";
import { OrderRow, STATUS_LABEL, fmtDate, money } from "@/lib/orders";

export type OrderWithItems = OrderRow & {
  order_items?: { product_name: string; size: string | null; color: string | null; qty: number }[];
};

const FILTERS = [
  { id: "all", label: "All" },
  { id: "active", label: "On the way" },
  { id: "delivered", label: "Delivered" },
  { id: "closed", label: "Cancelled / Returned" },
] as const;

function statusHeading(o: OrderWithItems) {
  if (o.status === "delivered") {
    return `Delivered on ${new Date(o.updated_at || o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`;
  }
  if (o.status === "cancelled") return "Cancelled";
  if (o.status === "returned") return "Refund Completed";
  return STATUS_LABEL[o.status] ?? o.status;
}

function statusColor(s: string) {
  if (s === "delivered") return "text-emerald-700";
  if (s === "cancelled" || s === "returned") return "text-red-700";
  return "text-ink";
}

export default function OrdersClient({ orders }: { orders: OrderWithItems[] }) {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<(typeof FILTERS)[number]["id"]>("all");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return orders.filter((o) => {
      if (tab === "active" && ["delivered", "cancelled", "returned"].includes(o.status)) return false;
      if (tab === "delivered" && o.status !== "delivered") return false;
      if (tab === "closed" && !["cancelled", "returned"].includes(o.status)) return false;
      if (!query) return true;
      const itemNames = (o.order_items ?? []).map((i) => i.product_name.toLowerCase()).join(" ");
      return o.order_no.toLowerCase().includes(query) || itemNames.includes(query);
    });
  }, [orders, q, tab]);

  if (orders.length === 0) {
    return (
      <div className="mt-8 rounded-3xl bg-white p-10 text-center">
        <Package className="mx-auto h-10 w-10 text-ink/30" />
        <p className="mt-3 text-ink/70">No orders yet.</p>
        <Link href="/shop" className="btn mt-5">Start shopping</Link>
      </div>
    );
  }

  return (
    <div className="mt-6">
      {/* Search bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-ink/45" />
        <input
          className="field !rounded-2xl !pl-10"
          placeholder="Search your order here"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {/* Filter pills */}
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setTab(f.id)}
            className={`whitespace-nowrap rounded-xl border px-4 py-1.5 text-xs font-medium transition ${
              tab === f.id
                ? "border-ink bg-ink text-white"
                : "border-ink/15 bg-white text-ink/75 hover:border-ink/40"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Flipkart-style order cards */}
      <div className="mt-4 divide-y divide-ink/10 overflow-hidden rounded-3xl bg-white">
        {filtered.map((o) => {
          const first = o.order_items?.[0];
          const extra = (o.order_items?.length ?? 0) - 1;
          const title = first
            ? `${first.product_name}${extra > 0 ? ` + ${extra} more` : ""}`
            : o.order_no;
          const meta = [
            o.order_no,
            first?.size && `Size ${first.size}`,
            first?.color,
            money(o.total),
          ]
            .filter(Boolean)
            .join(" · ");

          return (
            <Link
              key={o.id}
              href={`/account/orders/${o.order_no}`}
              className="flex items-center gap-4 p-4 transition hover:bg-fog/60 sm:p-5"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-fog text-ink/45">
                <Package className="h-7 w-7" />
              </div>

              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold ${statusColor(o.status)}`}>
                  {statusHeading(o)}
                </p>
                <p className="mt-0.5 truncate text-sm text-ink/85">{title}</p>
                <p className="mt-1 truncate text-xs text-ink/55">
                  {meta} · {fmtDate(o.created_at)}
                </p>
              </div>

              <ChevronRight className="h-5 w-5 shrink-0 text-ink/40" />
            </Link>
          );
        })}
        {filtered.length === 0 && (
          <p className="p-8 text-center text-sm text-ink/60">No matching orders found.</p>
        )}
      </div>
    </div>
  );
}
