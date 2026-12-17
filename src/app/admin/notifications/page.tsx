import { supabaseServer } from "@/lib/supabase/server";
import SendPush from "@/components/admin/SendPush";
import { fmtDate } from "@/lib/orders";
export const dynamic = "force-dynamic";
type M = { id: string; title: string; body: string; sent: number; failed: number; created_at: string };
export default async function Page() {
  const sb = supabaseServer();
  const c = await sb.from("push_tokens").select("*", { count: "exact", head: true });
  const m = await sb.from("push_messages").select("id,title,body,sent,failed,created_at").order("created_at", { ascending: false }).limit(10);
  const rows = (m.data ?? []) as M[];
  return (
    <section className="max-w-3xl">
      <h1 className="font-display text-3xl font-bold">Notifications</h1>
      {(c.error || m.error) && <p role="alert" className="mt-3 text-sm text-red-700">{(c.error ?? m.error)!.message}. Did you run 07_push.sql?</p>}
      <p className="mt-2 text-sm text-ink/60">{c.count ?? 0} device(s) have turned on notifications.</p>
      <div className="mt-5"><SendPush /></div>
      <div className="mt-5 rounded-3xl bg-white p-6 text-sm"><h2 className="font-display text-xl font-bold">Recent notifications</h2>
        {rows.length === 0 ? <p className="mt-3 text-ink/60">Nothing sent yet.</p> : <ul className="mt-3 divide-y divide-ink/10">{rows.map((r) => <li key={r.id} className="py-3"><b>{r.title}</b><span className="block text-ink/70">{r.body}</span><span className="text-xs text-ink/50">{fmtDate(r.created_at)} &middot; sent {r.sent}, failed {r.failed}</span></li>)}</ul>}</div>
    </section>
  );
}
