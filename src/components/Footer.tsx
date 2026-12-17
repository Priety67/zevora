import Link from "next/link";
import { PackageSearch, Ruler, Mail, CircleHelp } from "lucide-react";
import { brand } from "@/config/brand";

const help = [
  { t: "Track order", d: "See where your parcel is", h: "/track-order", i: PackageSearch },
  { t: "Size guide", d: "Find your fit", h: "/size-guide", i: Ruler },
  { t: "FAQ", d: "Quick answers", h: "/faq", i: CircleHelp },
  { t: "Contact us", d: "Write to our team", h: "/contact", i: Mail },
];
const cols = [
  { t: "Shop", l: [["Men", "/men"], ["Women", "/women"], ["Kids", "/kids"], ["New arrivals", "/new-arrivals"], ["Best sellers", "/best-sellers"], ["Trending", "/trending"]] },
  { t: "Help", l: [["Help center", "/help"], ["Track order", "/track-order"], ["Size guide", "/size-guide"], ["FAQ", "/faq"], ["Contact", "/contact"], ["Style journal", "/blog"], ["About", "/about"]] },
  { t: "Policies", l: [["All policies", "/policies"], ["Shipping", "/shipping-policy"], ["Returns and refunds", "/returns-refunds"], ["Cancellation", "/cancellation-policy"], ["Privacy", "/privacy-policy"], ["Terms", "/terms"]] },
];
const LinkList = ({ l }: { l: string[][] }) => (
  <ul className="space-y-3 text-sm text-white/70">{l.map(([label, href]) => (<li key={href}><Link href={href} className="hover:text-white">{label}</Link></li>))}</ul>
);

export default function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-7xl px-4 pt-14 md:px-8">
        <p className="font-display text-2xl font-bold">Need help?</p>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {help.map(({ t, d, h, i: Icon }) => (
            <Link key={h} href={h} className="group rounded-2xl border border-white/15 p-4 transition hover:bg-white hover:text-ink">
              <Icon size={22} /><p className="mt-3 text-sm font-semibold">{t}</p><p className="text-xs text-white/60 group-hover:text-ink/60">{d}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div><p className="font-display text-3xl font-extrabold">{brand.name}</p><p className="mt-2 max-w-xs text-sm text-white/70">{brand.tagline}</p>
            {(brand.contact.email || brand.contact.phone) && <p className="mt-4 space-y-1 text-sm text-white/70">{brand.contact.email}<br />{brand.contact.phone}</p>}</div>
          {cols.map((c) => (<div key={c.t} className="hidden md:block"><p className="mb-4 text-sm font-semibold">{c.t}</p><LinkList l={c.l} /></div>))}
        </div>
        <div className="mt-8 divide-y divide-white/10 border-y border-white/10 md:hidden">
          {cols.map((c) => (
            <details key={c.t} className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">{c.t}<span className="text-lg transition group-open:rotate-45">+</span></summary>
              <div className="mt-4"><LinkList l={c.l} /></div></details>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10 px-4 pb-28 pt-5 text-center text-xs text-white/50 md:pb-5">
        <p>
          <Link href="/terms" className="hover:text-white">Terms</Link> &middot; <Link href="/privacy-policy" className="hover:text-white">Privacy</Link> &middot; <Link href="/shipping-policy" className="hover:text-white">Shipping</Link> &middot; <Link href="/returns-refunds" className="hover:text-white">Returns</Link>
        </p>
        <p className="mt-2">&copy; {new Date().getFullYear()} {brand.name}. All rights reserved.</p>
      </div>
    </footer>
  );
}
