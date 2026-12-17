import Link from "next/link";
import { notFound } from "next/navigation";
import { posts } from "@/lib/blog";
import { brand } from "@/config/brand";
export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));
export function generateMetadata({ params }: { params: { slug: string } }) {
  const p = posts.find((x) => x.slug === params.slug); if (!p) return {};
  const url = `${brand.site}/blog/${p.slug}`;
  return { title: p.title, description: p.description, alternates: { canonical: url }, openGraph: { title: p.title, description: p.description, url, type: "article" } };
}
export default function Post({ params }: { params: { slug: string } }) {
  const p = posts.find((x) => x.slug === params.slug); if (!p) notFound();
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.description, datePublished: p.date, author: { "@type": "Organization", name: brand.name }, publisher: { "@type": "Organization", name: brand.name }, mainEntityOfPage: `${brand.site}/blog/${p.slug}` };
  const more = posts.filter((x) => x.slug !== p.slug).slice(0, 2);
  return (
    <article className="mx-auto max-w-2xl px-4 py-14 md:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <p className="text-sm"><Link href="/blog" className="underline">Style journal</Link></p>
      <h1 className="mt-3 font-display text-4xl font-bold leading-tight tracking-tight">{p.title}</h1>
      <p className="mt-3 text-sm text-ink/50">{new Date(p.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} &middot; {p.mins} min read</p>
      <p className="mt-6 text-lg text-ink/75">{p.description}</p>
      {p.sections.map((s) => (<section key={s.h} className="mt-8"><h2 className="font-display text-2xl font-bold">{s.h}</h2>{s.p.map((t, i) => <p key={i} className="mt-3 leading-relaxed text-ink/80">{t}</p>)}</section>))}
      <div className="mt-10 flex flex-wrap gap-3">{p.links.map(([l, h]) => <Link key={h} href={h} className="btn">{l}</Link>)}</div>
      <h2 className="mt-14 font-display text-xl font-bold">Keep reading</h2>
      <ul className="mt-3 space-y-2">{more.map((m) => <li key={m.slug}><Link href={`/blog/${m.slug}`} className="underline">{m.title}</Link></li>)}</ul>
    </article>
  );
}
