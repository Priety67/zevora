import ShopClient from "@/components/ShopClient";
import { fetchProducts } from "@/lib/catalog";
export const metadata = { title: "Search" };
export default async function Page({ searchParams }: { searchParams: { q?: string } }) {
  const all = await fetchProducts();
  return <ShopClient products={all} title="Search" q={searchParams.q ?? ""} />;
}
