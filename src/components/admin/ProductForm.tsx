"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

type V = { size: string; color_name: string; color_hex: string; stock: number };
export type FormProduct = { id?: string; name: string; slug: string; sku: string; description: string; category_name: string; audience: string; season: string;
  price: number; mrp: number; delivery_fee: number; material: string; care: string; images: string[]; featured: boolean; trending: boolean; best_seller: boolean; new_arrival: boolean; published: boolean; variants: V[] };
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const L = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="block text-sm"><span className="mb-1 block font-medium">{t}</span>{children}</label>;
const QUICK_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "4-5Y", "6-7Y", "8-9Y", "10-11Y"];

export default function ProductForm({ initial }: { initial: FormProduct }) {
  const router = useRouter(); const [p, setP] = useState<FormProduct>(initial); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const [pickedSizes, setPickedSizes] = useState<string[]>(["S", "M", "L", "XL"]);
  const [bulkColor, setBulkColor] = useState("Black");
  const [bulkHex, setBulkHex] = useState("#15181C");
  const [bulkStock, setBulkStock] = useState(10);
  const set = (x: Partial<FormProduct>) => setP((o) => ({ ...o, ...x }));
  const setV = (i: number, x: Partial<V>) => set({ variants: p.variants.map((v, j) => (j === i ? { ...v, ...x } : v)) });

  function toggleSize(sz: string) {
    setPickedSizes((prev) => (prev.includes(sz) ? prev.filter((x) => x !== sz) : [...prev, sz]));
  }

  function addPickedSizes() {
    const col = bulkColor.trim();
    if (!col) return setMsg("Enter a colour name before adding sizes.");
    if (!pickedSizes.length) return setMsg("Tap at least one size to add.");
    setMsg("");
    const existing = new Set(p.variants.map((v) => `${v.size.trim().toLowerCase()}::${v.color_name.trim().toLowerCase()}`));
    const additions: V[] = pickedSizes
      .filter((sz) => !existing.has(`${sz.toLowerCase()}::${col.toLowerCase()}`))
      .map((sz) => ({ size: sz, color_name: col, color_hex: bulkHex, stock: Math.max(0, Math.floor(Number(bulkStock) || 0)) }));
    if (!additions.length) return setMsg("Those size + colour combinations are already added.");
    set({ variants: [...p.variants, ...additions] });
  }

  async function upload(files: FileList | null) {
    if (!files) return; setMsg(""); setBusy(true); const sb = supabaseBrowser(); const urls: string[] = [];
    for (const f of Array.from(files)) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) { setMsg("Only JPG, PNG or WebP images are allowed."); continue; }
      if (f.size > 2 * 1024 * 1024) { setMsg(`${f.name} is over 2 MB. Compress it first.`); continue; }
      const ext = (f.name.split(".").pop() || "jpg").toLowerCase();
      const path = `${p.slug || "product"}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await sb.storage.from("products").upload(path, f, { cacheControl: "31536000", contentType: f.type });
      if (error) { setMsg(error.message); continue; }
      urls.push(sb.storage.from("products").getPublicUrl(path).data.publicUrl);
    }
    set({ images: [...p.images, ...urls] }); setBusy(false);
  }

  async function save() {
    setMsg("");
    if (!p.name.trim() || !p.slug.trim()) return setMsg("Name and slug are required.");
    if (!(p.price > 0) || p.mrp < p.price) return setMsg("Price must be above 0 and not more than the original price.");
    if (p.variants.some((v) => !v.size.trim() || !v.color_name.trim())) return setMsg("Every variant needs a size and a colour name.");
    setBusy(true);
    try {
      const sb = supabaseBrowser(); const { variants, id, ...rest } = p;
      const row = { ...rest, delivery_fee: Math.max(0, Number(p.delivery_fee) || 0), sku: p.sku.trim() || null, category_name: p.category_name.trim() || null };
      const res = id ? await sb.from("products").update({ ...row, updated_at: new Date().toISOString() }).eq("id", id).select("id").single()
                     : await sb.from("products").insert(row).select("id").single();
      if (res.error) return setMsg(res.error.message.includes("delivery_fee") ? "Run supabase/08_product_delivery.sql in Supabase SQL Editor first." : res.error.message);
      const pid = res.data.id;
      const del = await sb.from("product_variants").delete().eq("product_id", pid);
      if (del.error) return setMsg(del.error.message);
      if (variants.length) {
        const ins = await sb.from("product_variants").insert(variants.map((v) => ({ product_id: pid, size: v.size.trim(), color_name: v.color_name.trim(), color_hex: v.color_hex, stock: Math.max(0, Math.floor(Number(v.stock) || 0)) })));
        if (ins.error) return setMsg(ins.error.message + " (each size and colour pair must be unique)");
      }
      router.push("/admin/products"); router.refresh();
    } catch { setMsg("Could not reach the server. Check your internet and try again."); } finally { setBusy(false); }
  }

  return (
    <section className="max-w-3xl">
      <h1 className="font-display text-3xl font-bold">{p.id ? "Edit product" : "Add product"}</h1>
      <div className="mt-6 grid gap-4 rounded-3xl bg-white p-6 md:grid-cols-2">
        <L t="Name"><input className="field" value={p.name} onChange={(e) => set({ name: e.target.value, slug: p.id ? p.slug : slugify(e.target.value) })} /></L>
        <L t="Slug (used in the page address)"><input className="field" value={p.slug} onChange={(e) => set({ slug: slugify(e.target.value) })} /></L>
        <L t="SKU (optional)"><input className="field" value={p.sku} onChange={(e) => set({ sku: e.target.value })} /></L>
        <L t="Category (for example Hoodies)"><input className="field" value={p.category_name} onChange={(e) => set({ category_name: e.target.value })} /></L>
        <L t="Audience"><select className="field" value={p.audience} onChange={(e) => set({ audience: e.target.value })}><option value="men">Men</option><option value="women">Women</option><option value="kids">Kids</option></select></L>
        <L t="Season"><select className="field" value={p.season} onChange={(e) => set({ season: e.target.value })}><option value="all">All season</option><option value="winter">Winter</option><option value="summer">Summer</option><option value="monsoon">Monsoon</option></select></L>
        <L t="Selling price (Rs.)"><input className="field" type="number" min={0} value={p.price || ""} onChange={(e) => set({ price: Number(e.target.value) })} /></L>
        <L t="Original price (Rs.)"><input className="field" type="number" min={0} value={p.mrp || ""} onChange={(e) => set({ mrp: Number(e.target.value) })} /></L>
        <L t="Delivery">
          <select
            className="field"
            value={p.delivery_fee > 0 ? "paid" : "free"}
            onChange={(e) => set({ delivery_fee: e.target.value === "paid" ? (p.delivery_fee > 0 ? p.delivery_fee : 99) : 0 })}
          >
            <option value="free">Free delivery</option>
            <option value="paid">Paid delivery</option>
          </select>
        </L>
        {p.delivery_fee > 0 ? (
          <L t="Delivery charge (Rs.)">
            <input
              className="field"
              type="number"
              min={1}
              value={p.delivery_fee || ""}
              onChange={(e) => set({ delivery_fee: Math.max(1, Number(e.target.value) || 0) })}
            />
          </L>
        ) : (
          <div className="flex items-end pb-3 text-xs text-ink/60">Customer gets free delivery on this product.</div>
        )}
        <L t="Material"><input className="field" value={p.material} onChange={(e) => set({ material: e.target.value })} /></L>
        <L t="Washing instructions"><input className="field" value={p.care} onChange={(e) => set({ care: e.target.value })} /></L>
        <div className="md:col-span-2"><L t="Description"><textarea className="field min-h-24" value={p.description} onChange={(e) => set({ description: e.target.value })} /></L></div>
      </div>

      <div className="mt-4 rounded-3xl bg-white p-6">
        <p className="font-semibold">Images</p><p className="text-xs text-ink/60">JPG, PNG or WebP, up to 2 MB each. The first image is the main one.</p>
        <input className="mt-3 text-sm" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
        <div className="mt-4 flex flex-wrap gap-3">
          {p.images.map((u, i) => (
            <div key={u} className="w-24 text-xs"><div className="aspect-[3/4] overflow-hidden rounded-xl bg-fog"><img src={u} alt="" className="h-full w-full object-cover" /></div>
              <button type="button" className="mt-1 underline" onClick={() => set({ images: [u, ...p.images.filter((x) => x !== u)] })} disabled={i === 0}>{i === 0 ? "Main" : "Make main"}</button>
              <button type="button" className="ml-2 underline" onClick={() => set({ images: p.images.filter((x) => x !== u) })}>Remove</button></div>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-3xl bg-white p-6">
        <p className="font-semibold">Variants and stock</p>
        <p className="text-xs text-ink/60">Tap sizes below to add multiple sizes for one colour in 1 click, or add individual colour rows below.</p>

        {/* Quick Multi-Size Tap Selector */}
        <div className="mt-4 rounded-2xl border border-ink/10 bg-fog/50 p-4">
          <p className="text-xs font-semibold text-ink/75">Quick Add Sizes (tap to select)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {QUICK_SIZES.map((sz) => {
              const on = pickedSizes.includes(sz);
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => toggleSize(sz)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    on ? "border-ink bg-ink text-white" : "border-ink/15 bg-white text-ink/75 hover:border-ink/40"
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
          <div className="mt-3 grid grid-cols-2 items-end gap-2 sm:grid-cols-[1.5fr_auto_1fr_auto]">
            <L t="Colour name"><input className="field" placeholder="e.g. Red" value={bulkColor} onChange={(e) => setBulkColor(e.target.value)} /></L>
            <L t="Colour"><input type="color" className="h-11 w-14 rounded-xl border border-ink/15 bg-white" value={bulkHex} onChange={(e) => setBulkHex(e.target.value)} /></L>
            <L t="Stock each"><input className="field" type="number" min={0} value={bulkStock} onChange={(e) => setBulkStock(Number(e.target.value))} /></L>
            <button type="button" className="btn !px-5 !py-3 text-xs" onClick={addPickedSizes}>Add selected sizes</button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {p.variants.map((v, i) => (
            <div key={i} className="grid grid-cols-2 items-end gap-2 md:grid-cols-[1fr_1.5fr_auto_1fr_auto]">
              <L t="Size"><input className="field" value={v.size} onChange={(e) => setV(i, { size: e.target.value })} /></L>
              <L t="Colour name"><input className="field" value={v.color_name} onChange={(e) => setV(i, { color_name: e.target.value })} /></L>
              <L t="Colour"><input type="color" className="h-11 w-14 rounded-xl border border-ink/15 bg-white" value={v.color_hex} onChange={(e) => setV(i, { color_hex: e.target.value })} /></L>
              <L t="Stock"><input className="field" type="number" min={0} value={v.stock} onChange={(e) => setV(i, { stock: Number(e.target.value) })} /></L>
              <button type="button" className="btn-ghost !py-2" onClick={() => set({ variants: p.variants.filter((_, j) => j !== i) })}>Remove</button>
            </div>
          ))}
        </div>
        <button type="button" className="btn-ghost mt-4" onClick={() => set({ variants: [...p.variants, { size: "", color_name: "", color_hex: "#000000", stock: 0 }] })}>Add variant</button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-3xl bg-white p-6 text-sm md:grid-cols-5">
        {([["featured", "Featured"], ["trending", "Trending"], ["best_seller", "Best seller"], ["new_arrival", "New arrival"], ["published", "Published"]] as const).map(([k, l]) => (
          <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={p[k]} onChange={(e) => set({ [k]: e.target.checked } as Partial<FormProduct>)} />{l}</label>
        ))}
      </div>
      {msg && <p role="alert" className="mt-4 text-sm text-red-700">{msg}</p>}
      <button className="btn mt-6" onClick={save} disabled={busy}>{busy ? "Please wait" : "Save product"}</button>
    </section>
  );
}
