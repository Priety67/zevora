import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { docs } from "@/lib/pages";
import { posts } from "@/lib/blog";
import { fetchProducts } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await fetchProducts();
  const paths = ["", "/shop", "/men", "/women", "/kids", "/trending", "/new-arrivals", "/best-sellers", "/collections/winter", "/collections/summer", "/collections/monsoon",
    "/blog", "/download", "/track-order", "/help", "/policies", "/contact", ...Object.keys(docs).map((s) => `/${s}`), ...posts.map((p) => `/blog/${p.slug}`), ...products.map((p) => `/product/${p.slug}`)];
  return Array.from(new Set(paths)).map((p) => ({ url: `${brand.site}${p}`, lastModified: new Date() }));
}
