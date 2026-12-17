import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import LoginPrompt from "@/components/LoginPrompt";
import AcceptTerms from "@/components/AcceptTerms";
import PushPrompt from "@/components/PushPrompt";
import UpdatePassword from "@/components/UpdatePassword";
export const metadata = { title: "My account" };
export const dynamic = "force-dynamic";

export default async function Account() {
  let user: { id: string; email?: string } | null = null;
  let roles: { role: string }[] = []; let name = ""; let needsTerms = false;
  try {
    const sb = supabaseServer();
    user = (await sb.auth.getUser()).data.user;
    if (user) {
      roles = (await sb.from("user_roles").select("role")).data ?? [];
      name = (await sb.from("profiles").select("full_name").eq("id", user.id).maybeSingle()).data?.full_name ?? "";
      const t = await sb.from("terms_acceptance").select("id", { count: "exact", head: true }).eq("user_id", user.id);
      needsTerms = (t.count ?? 0) === 0;
    }
  } catch { user = null; }
  if (!user) return <LoginPrompt text="Please log in to see your orders, addresses and reviews." />;
  if (needsTerms) return <AcceptTerms userId={user.id} />;
  return (
    <section className="mx-auto max-w-xl px-4 py-16">
      <h1 className="font-display text-4xl font-bold tracking-tight">Hello{name ? `, ${name}` : ""}</h1>
      <p className="mt-2 text-ink/70">{user.email}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/account/orders" className="btn">My orders</Link>
        {roles.length > 0 && <Link href="/admin" className="btn-ghost">Open admin</Link>}
        <Link href="/track-order" className="btn-ghost">Track an order</Link>
        <form action="/auth/signout" method="post"><button className="btn-ghost">Log out</button></form>
      </div>
      <PushPrompt variant="card" />
      <UpdatePassword />
    </section>
  );
}
