import Link from "next/link";
import { brand } from "@/config/brand";
export const metadata = { title: "Contact us" };
export default function Contact() {
  const c = brand.contact; const has = c.email || c.phone || c.hours;
  return (
    <section className="mx-auto max-w-2xl px-4 py-14 md:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight">Contact us</h1>
      {has ? (
        <dl className="mt-8 space-y-4 rounded-3xl bg-white p-6 text-sm">
          {c.email && <div><dt className="font-semibold">Email</dt><dd><a className="underline" href={`mailto:${c.email}`}>{c.email}</a></dd></div>}
          {c.phone && <div><dt className="font-semibold">Phone</dt><dd><a className="underline" href={`tel:${c.phone}`}>{c.phone}</a></dd></div>}
          {c.hours && <div><dt className="font-semibold">Support hours</dt><dd>{c.hours}</dd></div>}
        </dl>
      ) : <p className="mt-6 text-ink/70">Our contact details will appear here soon.</p>}
      <p className="mt-8 text-sm text-ink/70">For an order query, keep your order number ready. You can also <Link href="/track-order" className="underline">track your order</Link> or read the <Link href="/faq" className="underline">FAQ</Link>.</p>
    </section>
  );
}
