import { notFound } from "next/navigation";
import Link from "next/link";
import { docs, faqs } from "@/lib/pages";
import { brand } from "@/config/brand";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(docs).map((slug) => ({ slug }));
export function generateMetadata({ params }: { params: { slug: string } }) {
  const d = docs[params.slug];
  return d ? { title: d.title, description: d.intro, alternates: { canonical: `${brand.site}/${params.slug}` } } : {};
}
export default function Page({ params }: { params: { slug: string } }) {
  const d = docs[params.slug]; if (!d) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 md:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight">{d.title}</h1>
      <p className="mt-4 text-lg text-ink/70">{d.intro}</p>
      {params.slug === "faq" && faqs.map((g) => (
        <div key={g.group} className="mt-10"><h2 className="font-display text-2xl font-bold">{g.group}</h2>
          <div className="mt-4 divide-y divide-ink/10 rounded-3xl bg-white">
            {g.items.map((it) => (<details key={it.q} className="group p-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">{it.q}<span className="text-xl transition group-open:rotate-45">+</span></summary><p className="mt-3 text-sm leading-relaxed text-ink/75">{it.a}</p></details>))}
          </div></div>
      ))}
      {d.sections.map((s, i) => (
        <section key={i} className="mt-9">
          {s.h && <h2 className="font-display text-2xl font-bold">{s.h}</h2>}
          {s.p?.map((t, j) => <p key={j} className="mt-3 leading-relaxed text-ink/80">{t}</p>)}
          {s.ul && <ul className="mt-3 list-disc space-y-2 pl-5 text-ink/80">{s.ul.map((t, j) => <li key={j}>{t}</li>)}</ul>}
        </section>
      ))}
      <p className="mt-12 text-sm text-ink/60">Questions? <Link href="/contact" className="underline">Contact us</Link> or visit the <Link href="/help" className="underline">Help center</Link>.</p>
    </article>
  );
}
