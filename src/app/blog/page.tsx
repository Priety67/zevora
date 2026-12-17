import Link from "next/link";
import { posts } from "@/lib/blog";
import { brand } from "@/config/brand";
export const metadata = { title: "Style journal", description: "Gen Z fashion trends, outfit ideas and style guides for every season.", alternates: { canonical: `${brand.site}/blog` } };
export default function Blog() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 md:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight">Style journal</h1>
      <p className="mt-3 max-w-xl text-ink/70">Trends, fit guides and outfit ideas for every season.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {posts.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="group rounded-3xl bg-white p-6 transition hover:-translate-y-1">
            <p className="text-xs text-ink/50">{new Date(p.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} &middot; {p.mins} min read</p>
            <h2 className="mt-3 font-display text-2xl font-bold leading-tight group-hover:text-season">{p.title}</h2>
            <p className="mt-2 text-sm text-ink/70">{p.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
