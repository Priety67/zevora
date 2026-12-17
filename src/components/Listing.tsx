import { Product } from "@/lib/data";
import { fetchProducts } from "@/lib/catalog";
import ShopClient from "./ShopClient";
export default async function Listing({ title, filter }: { title: string; filter: (p: Product) => boolean }) {
  const all = await fetchProducts();
  return <ShopClient products={all.filter(filter)} title={title} />;
}
