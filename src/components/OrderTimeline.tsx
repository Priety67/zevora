import { EventRow, STATUS_LABEL, fmtDate } from "@/lib/orders";

const bad = (s: string) => s === "cancelled" || s === "returned";
const tone = (s: string) => (bad(s) ? "bg-red-500" : s === "delivered" ? "bg-emerald-500" : "bg-season");
const ring = (s: string) => (bad(s) ? "ring-red-500/25" : s === "delivered" ? "ring-emerald-500/25" : "ring-season/25");

// Oldest first: "Order confirmed" on top, every new update is added below.
// The blue line runs down to the latest update, and the big dot marks where the order is now.
export default function OrderTimeline({ events, showPrivate = false, actions }: { events: EventRow[]; showPrivate?: boolean; actions?: Record<string, React.ReactNode> }) {
  if (!events.length) return <p className="text-sm text-ink/60">No updates yet.</p>;
  const list = [...events].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  return (
    <ol>
      {list.map((e, i) => {
        const last = i === list.length - 1;
        return (
          <li key={e.id} className="relative pb-7 pl-8 last:pb-0">
            {!last && <span aria-hidden className="absolute -bottom-1 left-[6px] top-5 w-0.5 bg-season" />}
            <span aria-hidden className={`absolute left-0 top-1 h-3.5 w-3.5 rounded-full ${last ? `ring-4 ${ring(e.status)} ${tone(e.status)}` : "bg-season"}`} />
            <p className="font-semibold">{STATUS_LABEL[e.status] ?? e.status}{last && <span className="ml-2 rounded-full bg-ink/10 px-2 py-0.5 text-[10px] font-medium">Latest</span>}{showPrivate && !e.customer_visible && <span className="ml-2 rounded bg-ink/10 px-2 py-0.5 text-[10px] font-medium">private</span>}</p>
            {e.location && <p className="text-sm text-ink/60">{e.location}</p>}
            {e.note && <p className="text-sm">{e.note}</p>}
            <p className="text-xs text-ink/50">{fmtDate(e.created_at)}</p>
            {actions?.[e.id]}
          </li>
        );
      })}
    </ol>
  );
}
