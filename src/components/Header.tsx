import Link from "next/link";
import { Search, Heart, User } from "lucide-react";
import { brand } from "@/config/brand";
import CartBadge from "./CartBadge";

export default function Header() {
  return (
    <>
      <div className="bg-ink px-4 py-2 text-center text-xs tracking-wide text-white">Free delivery on orders above Rs. {brand.delivery.freeAbove}</div>
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-fog/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
          <Link href="/" className="font-display text-2xl font-extrabold tracking-tight">{brand.name}</Link>
          <nav className="hidden gap-7 text-sm font-medium md:flex" aria-label="Main">
            {brand.nav.map((n) => (<Link key={n.href} href={n.href} className="hover:text-season">{n.label}</Link>))}
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/search" aria-label="Search"><Search size={20} /></Link>
            <Link href="/wishlist" aria-label="Wishlist" className="hidden md:block"><Heart size={20} /></Link>
            <Link href="/account" aria-label="Account" className="hidden md:block"><User size={20} /></Link>
            <CartBadge />
          </div>
        </div>
      </header>
    </>
  );
}
