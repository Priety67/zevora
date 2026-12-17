import Link from "next/link";
export const metadata = { title: "Policies" };
const list = [
  ["Shipping policy", "/shipping-policy", "Delivery areas, dispatch time and delivery charges."],
  ["Returns and refunds", "/returns-refunds", "How to return an item and how refunds work."],
  ["Cancellation policy", "/cancellation-policy", "When an order can be cancelled."],
  ["Privacy policy", "/privacy-policy", "What data we collect and how we use it."],
  ["Terms and conditions", "/terms", "The rules for using our website and placing orders."],
];
export default function Policies() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-14 md:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight">Our policies</h1>
      <ul className="mt-8 divide-y divide-ink/10 rounded-3xl bg-white">
        {list.map(([t, h, d]) => (<li key={h}><Link href={h} className="flex items-center justify-between gap-4 p-5 hover:bg-fog"><span><span className="block font-semibold">{t}</span><span className="text-sm text-ink/60">{d}</span></span><span aria-hidden>&rarr;</span></Link></li>))}
      </ul>
    </section>
  );
}
