"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Heart, ShoppingBag, User } from "lucide-react";
import { useStore } from "@/lib/store";

const within = (p: string, roots: string[]) => roots.some((r) => p === r || p.startsWith(r + "/"));
const tabs = [
  { href: "/", label: "Home", icon: Home, match: (p: string) => p === "/" },
  { href: "/shop", label: "Shop", icon: LayoutGrid, match: (p: string) => within(p, ["/shop", "/men", "/women", "/kids", "/collections", "/trending", "/new-arrivals", "/best-sellers", "/product", "/search", "/blog"]) },
  { href: "/wishlist", label: "Wishlist", icon: Heart, match: (p: string) => within(p, ["/wishlist"]) },
  { href: "/cart", label: "Cart", icon: ShoppingBag, match: (p: string) => within(p, ["/cart", "/checkout"]) },
  { href: "/account", label: "Account", icon: User, match: (p: string) => within(p, ["/account", "/login", "/register"]) },
];

export default function BottomNav() {
  const path = usePathname();
  const { count, wish } = useStore();
  const idx = tabs.findIndex((t) => t.match(path));

  return (
    <nav aria-label="Mobile" className="pointer-events-auto fixed inset-x-3 bottom-3 z-[60] md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="rounded-full border border-white/80 bg-[#edf1ef]/85 px-2 py-2 shadow-[0_8px_32px_rgba(16,24,32,0.12),inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-xl">
        <ul className="flex items-center justify-between">
          {tabs.map((t, i) => {
            const active = i === idx;
            const Icon = t.icon;
            const badge = t.href === "/cart" ? count : t.href === "/wishlist" ? wish.length : 0;
            return (
              <li key={t.href} className="flex-1">
                <Link
                  href={t.href}
                  prefetch={true}
                  aria-current={active ? "page" : undefined}
                  className="flex touch-manipulation select-none flex-col items-center justify-center gap-1 py-0.5 active:scale-95 transition-transform duration-100"
                >
                  <span
                    className={`relative flex h-9 w-14 items-center justify-center rounded-full transition-colors duration-150 ${
                      active ? "bg-ink text-white shadow-sm" : "text-ink/55 hover:text-ink/80"
                    }`}
                  >
                    <Icon size={20} strokeWidth={active ? 2.2 : 1.9} />
                    {badge > 0 && (
                      <span
                        className={`absolute right-2.5 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-season px-1 text-[10px] font-semibold text-white ring-2 ${
                          active ? "ring-ink" : "ring-[#edf1ef]"
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </span>
                  <span
                    className={`text-[11px] leading-none transition-colors ${
                      active ? "font-semibold text-ink" : "font-medium text-ink/55"
                    }`}
                  >
                    {t.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
