"use client";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useStore } from "@/lib/store";
export default function CartBadge() {
  const { count } = useStore();
  return (
    <Link href="/cart" aria-label="Cart" className="relative">
      <ShoppingBag size={20} />
      {count > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] text-white">{count}</span>}
    </Link>
  );
}
