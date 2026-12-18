import Link from "next/link";
import SeasonHero from "@/components/SeasonHero";
import BannerSlider from "@/components/BannerSlider";
import PushPrompt from "@/components/PushPrompt";
import ProductCard from "@/components/ProductCard";
import { fetchProducts, fetchBanners } from "@/lib/catalog";
import type { Product } from "@/lib/data";

const aud = [
  { t: "Men", h: "/men", d: "Tees, hoodies, jackets, denim" },
  { t: "Women", h: "/women", d: "Dresses, tops, knits, trousers" },
  { t: "Kids", h: "/kids", d: "Everyday sets for every weather" },
];
const Row = ({ title, href, items }: { title: string; href: string; items: Product[] }) => items.length === 0 ? null : (
  <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
    <div className="mb-6 flex items-end justify-between"><h2 className="font-display text-3xl font-bold tracking-tight">{title}</h2><Link href={href} className="text-sm underline underline-offset-4">View all</Link></div>
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{items.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
  </section>
);

export default async function Home() {
  const [products, banners] = await Promise.all([fetchProducts(), fetchBanners()]);
  const word = "Winter  Summer  Monsoon  All Season  ";
  return (
    <>
      <PushPrompt variant="banner" />
      <SeasonHero />
      {banners.length > 0 && <BannerSlider banners={banners} />}
      <div className="overflow-hidden border-y border-ink/10 bg-ink py-4 text-white" aria-hidden>
        <div className="marquee flex w-max whitespace-nowrap font-display text-2xl font-bold">{[0, 1].map((n) => <span key={n} className="px-4">{word.repeat(4)}</span>)}</div>
      </div>
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-8">
        <h2 className="font-display text-3xl font-bold tracking-tight">Shop by who it is for</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {aud.map((a, i) => (
            <Link key={a.h} href={a.h} className={`flex min-h-52 flex-col justify-end rounded-3xl p-6 transition hover:-translate-y-1 ${i === 1 ? "bg-ink text-white" : "bg-white"}`}>
              <span className="font-display text-3xl font-bold">{a.t}</span><span className="mt-1 text-sm opacity-70">{a.d}</span>
            </Link>
          ))}
        </div>
      </section>
      <Row title="Trending now" href="/trending" items={products.filter((p) => p.trending).slice(0, 4)} />
      <Row title="New arrivals" href="/new-arrivals" items={products.filter((p) => p.isNew).slice(0, 4)} />
      <Row title="Best sellers" href="/best-sellers" items={products.filter((p) => p.best).slice(0, 4)} />
      {products.length > 0 && <Row title="All products" href="/shop" items={products.slice(0, 8)} />}
    </>
  );
}
