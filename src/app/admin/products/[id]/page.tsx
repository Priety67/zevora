import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import ProductForm, { FormProduct } from "@/components/admin/ProductForm";
export const dynamic = "force-dynamic";
const blank: FormProduct = { name: "", slug: "", sku: "", description: "", category_name: "", audience: "men", season: "all", price: 0, mrp: 0, delivery_fee: 0,
  material: "", care: "", images: [], featured: false, trending: false, best_seller: false, new_arrival: false, published: false, variants: [{ size: "M", color_name: "Black", color_hex: "#15181C", stock: 10 }] };
export default async function Page({ params }: { params: { id: string } }) {
  if (params.id === "new") return <ProductForm initial={blank} />;
  const { data } = await supabaseServer().from("products").select("*, product_variants(size,color_name,color_hex,stock)").eq("id", params.id).maybeSingle();
  if (!data) notFound();
  const { product_variants, ...p } = data;
  const init: FormProduct = { ...blank, ...p, price: Number(p.price), mrp: Number(p.mrp), delivery_fee: p.delivery_fee === null || p.delivery_fee === undefined ? 0 : Number(p.delivery_fee), sku: p.sku ?? "", description: p.description ?? "", category_name: p.category_name ?? "",
    material: p.material ?? "", care: p.care ?? "", variants: product_variants.map((v: { size: string; color_name: string; color_hex: string | null; stock: number }) => ({ size: v.size, color_name: v.color_name, color_hex: v.color_hex ?? "#000000", stock: v.stock })) };
  return <ProductForm initial={init} />;
}
