import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import RowActions from "@/components/admin/RowActions";
export const dynamic = "force-dynamic";
export default async function Products() {
  const sb = supabaseServer();
  const { data, error } = await sb.from("products").select("id,name,price,published,images,product_variants(stock)").order("created_at", { ascending: false });
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Products</h1>
        <div className="flex gap-2">
          <Link href="/admin/products/bulk" className="btn-ghost text-xs">Bulk import</Link>
          <Link href="/admin/products/new" className="btn">Add product</Link>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error.message}. Did you run 01_core.sql and 03_product_category.sql?</p>}
      {data && data.length === 0 && <p className="mt-10 text-ink/60">No products yet. Add your first one.</p>}
      <ul className="mt-6 divide-y divide-ink/10 rounded-3xl bg-white">
        {data?.map((p) => {
          const stock = (p.product_variants as { stock: number }[]).reduce((a, v) => a + v.stock, 0);
          return (
            <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-fog">{p.images?.[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}</div>
              <div className="min-w-0 flex-1 text-sm"><p className="truncate font-semibold">{p.name}</p><p className="text-ink/60">Rs. {p.price} &middot; stock {stock} &middot; {p.published ? "Published" : "Draft"}</p></div>
              <Link href={`/admin/products/${p.id}`} className="btn-ghost !px-4 !py-2">Edit</Link>
              <RowActions id={p.id} published={p.published} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
