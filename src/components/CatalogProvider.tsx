"use client";
import { createContext, useContext, useMemo } from "react";
import type { Product } from "@/lib/data";
type Ctx = { products: Product[]; get: (slug: string) => Product | undefined };
const C = createContext<Ctx>({ products: [], get: () => undefined });
export function CatalogProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  const value = useMemo(() => ({ products, get: (s: string) => products.find((p) => p.slug === s) }), [products]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export const useCatalog = () => useContext(C);
