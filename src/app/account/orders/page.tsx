import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import LoginPrompt from "@/components/LoginPrompt";
import { OrderRow, STATUS_LABEL, chipClass, fmtDate, money } from "@/lib/orders";
export const metadata = { title: "My orders" };
export const dynamic = "force-dynamic";
export default async function Orders() {
  let user: { id: string } | null = null; let orders: OrderRow[] = [];
  try {
    const sb = supabaseServer(); user = (await sb.auth.getUser()).data.user;
    if (user) orders = ((await sb.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false })).data ?? []) as OrderRow[];
  } catch { user = null; }
  if (!user) return <LoginPrompt text="Please log in to see your orders." />;
  return (
    <section className="mx-auto max-w-3xl px-4 py-12 md:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight">My orders</h1>
      {orders.length === 0 ? <p className="mt-8 text-ink/60">No orders yet. <Link href="/shop" className="underline">Start shopping</Link></p> : (
        <ul className="mt-8 divide-y divide-ink/10 rounded-3xl bg-white">
          {orders.map((o) => (
            <li key={o.id}><Link href={`/account/orders/${o.order_no}`} className="flex flex-wrap items-center justify-between gap-3 p-5 hover:bg-fog">
              <span><span className="block font-semibold">{o.order_no}</span><span className="text-sm text-ink/60">{fmtDate(o.created_at)}</span></span>
              <span className="text-right"><span className={`rounded-full px-3 py-1 text-xs font-medium ${chipClass(o.status)}`}>{STATUS_LABEL[o.status] ?? o.status}</span><span className="mt-1 block text-sm font-semibold">{money(o.total)}</span></span>
            </Link></li>
          ))}
        </ul>
      )}
    </section>
  );
}
