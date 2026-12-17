import { EventRow, STATUS_LABEL, fmtDate } from "@/lib/orders";

const bad = (s: string) => s === "cancelled" || s === "returned";
const dot = (s: string) => (bad(s) ? "bg-red-600" : "bg-emerald-600");
const line = (s: string) => (bad(s) ? "bg-red-500" : "bg-emerald-600");
const ring = (s: string) => (bad(s) ? "ring-red-600/20" : "ring-emerald-600/20");

const fmtShortDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "2-digit",
    timeZone: "Asia/Kolkata",
  });

// Oldest first: Flipkart-style green vertical timeline
export default function OrderTimeline({
  events,
  showPrivate = false,
  actions,
}: {
  events: EventRow[];
  showPrivate?: boolean;
  actions?: Record<string, React.ReactNode>;
}) {
  if (!events.length) return <p className="text-sm text-ink/60">No updates yet.</p>;
  const list = [...events].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  return (
    <ol>
      {list.map((e, i) => {
        const last = i === list.length - 1;
        return (
          <li key={e.id} className="relative pb-7 pl-8 last:pb-0">
            {!last && (
              <span
                aria-hidden
                className={`absolute -bottom-1 left-[5px] top-4 w-0.5 ${line(e.status)}`}
              />
            )}
            <span
              aria-hidden
              className={`absolute left-0 top-1 h-3 w-3 rounded-full ${dot(e.status)} ${
                last ? `ring-4 ${ring(e.status)}` : ""
              }`}
            />
            <p className="text-sm font-semibold text-ink">
              {STATUS_LABEL[e.status] ?? e.status}{" "}
              <span className="font-normal text-ink/55">{fmtShortDay(e.created_at)}</span>
              {showPrivate && !e.customer_visible && (
                <span className="ml-2 rounded bg-ink/10 px-2 py-0.5 text-[10px] font-medium">
                  private
                </span>
              )}
            </p>
            {e.note && <p className="mt-1 text-xs text-ink/80">{e.note}</p>}
            {e.location && <p className="mt-0.5 text-xs text-ink/60">{e.location}</p>}
            <p className="mt-0.5 text-[11px] text-ink/45">{fmtDate(e.created_at)}</p>
            {actions?.[e.id]}
          </li>
        );
      })}
    </ol>
  );
}
