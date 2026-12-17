"use client";
import { useStore } from "@/lib/store";
import { useCatalog } from "@/components/CatalogProvider";
import { brand } from "@/config/brand";
import { calcDeliveryFee } from "@/lib/data";

export function useTotals() {
  const { cart } = useStore(); const { get } = useCatalog();
  const lines = cart.map((l, i) => ({ ...l, i, p: get(l.slug)! })).filter((l) => l.p);
  const sub = lines.reduce((a, l) => a + l.p.price * l.qty, 0);
  const mrp = lines.reduce((a, l) => a + l.p.mrp * l.qty, 0);
  const fee = calcDeliveryFee(lines, sub, brand.delivery);
  return { lines, sub, discount: mrp - sub, fee, total: sub + fee };
}
