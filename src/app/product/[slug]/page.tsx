import { notFound } from "next/navigation";
import { fetchProducts } from "@/lib/catalog";
import { brand } from "@/config/brand";
import ProductClient from "@/components/ProductClient";
import ProductCard from "@/components/ProductCard";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = (await fetchProducts()).find((x) => x.slug === params.slug); if (!p) return {};
  return { title: p.name, description: p.description || `${p.name} from ${brand.name}`, alternates: { canonical: `${brand.site}/product/${p.slug}` }, openGraph: { title: p.name, images: p.images[0] ? [p.images[0]] : undefined } };
}
export default async function Page({ params }: { params: { slug: string } }) {
  const all = await fetchProducts(); const p = all.find((x) => x.slug === params.slug); if (!p) notFound();
  const rel = all.filter((x) => x.slug !== p.slug && (x.audience === p.audience || x.season === p.season)).slice(0, 4);
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.name, image: p.images, description: p.description || p.name, sku: p.sku || undefined, brand: { "@type": "Brand", name: brand.name },
    offers: { "@type": "Offer", priceCurrency: "INR", price: p.price, availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: `${brand.site}/product/${p.slug}` } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ProductClient p={p} />
      {rel.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 md:px-8">
          <h2 className="font-display text-2xl font-bold">You may also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{rel.map((r) => <ProductCard key={r.slug} p={r} />)}</div>
        </section>
      )}
    </>
  );
}
