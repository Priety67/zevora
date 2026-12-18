"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

const SAMPLE_CSV = `name,audience,category,season,price,mrp,color,color_hex,sizes,stock
Zevora Red Heavy Tee,men,Oversized T-shirts,all,999,1299,Red,#DC2626,S|M|L|XL,15
Zevora Olive Hoodie,men,Hoodies,winter,1899,2399,Olive,#4D5D3B,S|M|L|XL,12
Zevora Rose Midi Dress,women,Dresses,summer,1799,2299,Rose,#E11D48,S|M|L|XL,10`;

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function BulkProductsPage() {
  const router = useRouter();
  const [csv, setCsv] = useState(SAMPLE_CSV);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function importCsv() {
    setMsg("");
    const lines = csv
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return setMsg("Paste a header row plus at least 1 product row.");

    setBusy(true);
    const sb = supabaseBrowser();
    let ok = 0;
    const errors: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim());
      const [name, audience = "men", category = "Apparel", season = "all", priceS, mrpS, color = "Black", colorHex = "#15181C", sizesS = "S|M|L|XL", stockS = "10"] = cols;
      if (!name || !priceS) {
        errors.push(`Row ${i + 1}: missing name or price`);
        continue;
      }
      const price = Number(priceS);
      const mrp = Math.max(price, Number(mrpS || price));
      const slug = `${slugify(name)}-${Date.now().toString(36).slice(-4)}${i}`;
      const { data: prod, error: pErr } = await sb
        .from("products")
        .insert({
          name,
          slug,
          audience: ["men", "women", "kids"].includes(audience) ? audience : "men",
          category_name: category,
          season: ["winter", "summer", "monsoon", "all"].includes(season) ? season : "all",
          price,
          mrp,
          published: true,
        })
        .select("id")
        .single();

      if (pErr || !prod) {
        errors.push(`Row ${i + 1} (${name}): ${pErr?.message ?? "insert failed"}`);
        continue;
      }

      const sizes = sizesS.split("|").map((s) => s.trim()).filter(Boolean);
      const stock = Math.max(0, Math.floor(Number(stockS) || 10));
      if (sizes.length > 0) {
        await sb.from("product_variants").insert(
          sizes.map((size) => ({
            product_id: prod.id,
            size,
            color_name: color,
            color_hex: colorHex,
            stock,
          }))
        );
      }
      ok++;
    }

    setBusy(false);
    setMsg(`Imported ${ok} product(s).${errors.length ? " Errors: " + errors.join("; ") : ""}`);
    if (ok > 0) router.refresh();
  }

  return (
    <section className="max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">Bulk Import Products</h1>
        <Link href="/admin/products" className="text-sm underline">Back to products</Link>
      </div>
      <div className="rounded-3xl bg-white p-6 text-sm">
        <p className="text-ink/70">
          Paste CSV rows below (use <code>|</code> between sizes like <code>S|M|L|XL</code>) to create many products at once.
        </p>
        <textarea
          className="field mt-4 min-h-56 font-mono text-xs"
          value={csv}
          onChange={(e) => setCsv(e.target.value)}
        />
        <button type="button" onClick={importCsv} disabled={busy} className="btn mt-4">
          {busy ? "Importing..." : "Import products"}
        </button>
        {msg && <p role="status" className="mt-3 text-sm text-ink/80">{msg}</p>}
      </div>
    </section>
  );
}
