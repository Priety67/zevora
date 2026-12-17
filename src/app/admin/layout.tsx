import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
export const metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";
// Server-side gate for every /admin page. Database policies enforce the same rule again.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let allowed = false;
  try {
    const sb = supabaseServer();
    const { data: { user } } = await sb.auth.getUser();
    if (user) { const { data: roles } = await sb.from("user_roles").select("role"); allowed = !!roles && roles.length > 0; }
  } catch { allowed = false; }
  if (!allowed) return <div className="px-4 py-24 text-center"><h1 className="font-display text-3xl font-bold">Page not found</h1><Link href="/" className="btn mt-6">Go home</Link></div>;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">
      <nav className="mb-8 flex gap-2 overflow-x-auto pb-1 text-sm" aria-label="Admin">
        {[["/admin", "Dashboard"], ["/admin/products", "Products"], ["/admin/products/new", "Add product"], ["/admin/orders", "Orders"], ["/admin/reports", "CA Reports"], ["/admin/returns", "Returns"], ["/admin/banners", "Banners"], ["/admin/coupons", "Coupons"], ["/admin/settings", "Seasons & Gateway"], ["/admin/notifications", "Notifications"]].map(([h, l]) => (
          <Link key={h} href={h} className="whitespace-nowrap rounded-full bg-white px-4 py-2 hover:bg-ink hover:text-white">{l}</Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
