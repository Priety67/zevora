import { createClient } from "@supabase/supabase-js";
import { products as fallbackProducts, type Product, type Banner } from "./data";

type Row = {
  slug: string; name: string; sku: string | null; description: string | null; category_name: string | null;
  audience: "men" | "women" | "kids"; season: "winter" | "summer" | "monsoon" | "all"; price: number | string; mrp: number | string; delivery_fee?: number | string | null;
  material: string | null; care: string | null; images: string[] | null; trending: boolean; best_seller: boolean; new_arrival: boolean;
  product_variants: { size: string; color_name: string; color_hex: string | null; stock: number }[] | null;
};

// Reads published products straight from Supabase (public read, protected by RLS). Never cached, so admin changes show at once.
export async function fetchProducts(): Promise<Product[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return fallbackProducts;
  try {
    const sb = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input: RequestInfo | URL, init?: RequestInit) => fetch(input, { ...init, cache: "no-store" }) },
    });
    const { data, error } = await sb.from("products").select("*, product_variants(size,color_name,color_hex,stock)").eq("published", true).order("created_at", { ascending: false });
    if (error || !data || data.length === 0) return fallbackProducts;
    return (data as unknown as Row[]).map((r) => {
      const v = r.product_variants ?? [];
      const sizes = Array.from(new Set(v.map((x) => x.size)));
      const colors: { name: string; hex: string }[] = [];
      v.forEach((x) => { if (!colors.some((c) => c.name === x.color_name)) colors.push({ name: x.color_name, hex: x.color_hex ?? "#999999" }); });
      return {
        slug: r.slug, name: r.name, sku: r.sku ?? "", audience: r.audience, category: r.category_name ?? "", season: r.season,
        price: Number(r.price), mrp: Number(r.mrp), deliveryFee: r.delivery_fee === null || r.delivery_fee === undefined ? null : Number(r.delivery_fee), sizes, colors, stock: v.reduce((a, x) => a + x.stock, 0),
        trending: r.trending, best: r.best_seller, isNew: r.new_arrival, material: r.material ?? "", care: r.care ?? "", images: r.images ?? [],
        description: r.description ?? undefined, variants: v.map((x) => ({ size: x.size, color: x.color_name, stock: x.stock })),
      } as Product;
    });
  } catch { return []; }
}

type BannerRow = { id: string; title: string | null; subtitle: string | null; cta_text: string | null; link: string | null; image_url: string | null; mobile_image_url: string | null };

// Active banners in the order set in admin.
export async function fetchBanners(): Promise<Banner[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  try {
    const sb = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input: RequestInfo | URL, init?: RequestInit) => fetch(input, { ...init, cache: "no-store" }) },
    });
    const { data, error } = await sb.from("banners").select("*").eq("active", true).order("sort", { ascending: true });
    if (error || !data) return [];
    return (data as unknown as BannerRow[]).filter((b) => b.image_url).map((b) => ({
      id: b.id, title: b.title ?? "", subtitle: b.subtitle ?? "", cta: b.cta_text ?? "", link: b.link ?? "", image: b.image_url ?? "", mobile: b.mobile_image_url ?? "",
    }));
  } catch { return []; }
}
