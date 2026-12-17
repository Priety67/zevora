import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import BannerRowActions from "@/components/admin/BannerRowActions";
export const dynamic = "force-dynamic";
export default async function Banners() {
  const { data, error } = await supabaseServer().from("banners").select("id,title,image_url,active,sort").order("sort", { ascending: true });
  const order = (data ?? []).map((b) => b.id as string);
  return (
    <section>
      <div className="flex items-center justify-between"><h1 className="font-display text-3xl font-bold">Banners</h1><Link href="/admin/banners/new" className="btn">Add banner</Link></div>
      <p className="mt-2 text-sm text-ink/60">Active banners slide on the home page in this order. With no active banner, the default season hero is shown.</p>
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error.message}. Did you run 04_banners.sql?</p>}
      {data && data.length === 0 && <p className="mt-10 text-ink/60">No banners yet.</p>}
      <ul className="mt-6 divide-y divide-ink/10 rounded-3xl bg-white">
        {data?.map((b, idx) => (
          <li key={b.id} className="flex flex-wrap items-center gap-4 p-4">
            <div className="h-14 w-28 shrink-0 overflow-hidden rounded-xl bg-fog">{b.image_url && <img src={b.image_url} alt="" className="h-full w-full object-cover" />}</div>
            <div className="min-w-0 flex-1 text-sm"><p className="truncate font-semibold">{b.title || "(no title)"}</p><p className="text-ink/60">#{idx + 1} &middot; {b.active ? "Active" : "Hidden"}</p></div>
            <Link href={`/admin/banners/${b.id}`} className="btn-ghost !px-4 !py-2">Edit</Link>
            <BannerRowActions id={b.id} active={b.active} index={idx} order={order} />
          </li>
        ))}
      </ul>
    </section>
  );
}
