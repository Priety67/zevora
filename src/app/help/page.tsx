import Link from "next/link";
import { PackageSearch, Ruler, Mail, CircleHelp, Truck, RotateCcw, Ban, ShieldCheck, FileText } from "lucide-react";
export const metadata = { title: "Help center" };
const topics = [
  { t: "Track your order", d: "Enter your order number to see every update.", h: "/track-order", i: PackageSearch },
  { t: "Size guide", d: "Measure once, order with confidence.", h: "/size-guide", i: Ruler },
  { t: "FAQ", d: "Answers to common questions.", h: "/faq", i: CircleHelp },
  { t: "Contact us", d: "Still stuck? Write to our team.", h: "/contact", i: Mail },
];
const policies = [
  { t: "Shipping policy", h: "/shipping-policy", i: Truck }, { t: "Returns and refunds", h: "/returns-refunds", i: RotateCcw },
  { t: "Cancellation policy", h: "/cancellation-policy", i: Ban }, { t: "Privacy policy", h: "/privacy-policy", i: ShieldCheck }, { t: "Terms and conditions", h: "/terms", i: FileText },
];
export default function Help() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 md:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight">How can we help?</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {topics.map(({ t, d, h, i: Icon }) => (
          <Link key={h} href={h} className="flex gap-4 rounded-3xl bg-white p-6 transition hover:-translate-y-1"><Icon size={26} className="shrink-0 text-season" /><div><p className="font-display text-xl font-bold">{t}</p><p className="mt-1 text-sm text-ink/70">{d}</p></div></Link>
        ))}
      </div>
      <h2 className="mt-14 font-display text-2xl font-bold">Policies</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {policies.map(({ t, h, i: Icon }) => (<Link key={h} href={h} className="flex items-center gap-3 rounded-2xl border border-ink/15 p-4 text-sm font-medium hover:bg-ink hover:text-white"><Icon size={18} />{t}</Link>))}
      </div>
    </section>
  );
}
