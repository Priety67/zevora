"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
export type Line = { slug: string; size: string; color: string; qty: number };
type Ctx = {
  cart: Line[]; wish: string[]; count: number;
  add: (l: Line) => void; remove: (i: number) => void; setQty: (i: number, q: number) => void;
  clear: () => void; toggleWish: (slug: string) => void;
};
const C = createContext<Ctx | null>(null);
const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Line[]>([]); const [wish, setWish] = useState<string[]>([]); const [ready, setReady] = useState(false);
  useEffect(() => { setCart(read("zv-cart", [])); setWish(read("zv-wish", [])); setReady(true); }, []);
  useEffect(() => { if (!ready) return; try { localStorage.setItem("zv-cart", JSON.stringify(cart)); localStorage.setItem("zv-wish", JSON.stringify(wish)); } catch {} }, [cart, wish, ready]);
  const add = useCallback((l: Line) => setCart((c) => { const i = c.findIndex((x) => x.slug === l.slug && x.size === l.size && x.color === l.color); if (i < 0) return [...c, l]; const n = [...c]; n[i] = { ...n[i], qty: n[i].qty + l.qty }; return n; }), []);
  const remove = useCallback((i: number) => setCart((c) => c.filter((_, j) => j !== i)), []);
  const setQty = useCallback((i: number, q: number) => setCart((c) => c.map((x, j) => (j === i ? { ...x, qty: Math.max(1, q) } : x))), []);
  const clear = useCallback(() => setCart([]), []);
  const toggleWish = useCallback((s: string) => setWish((w) => (w.includes(s) ? w.filter((x) => x !== s) : [...w, s])), []);
  return <C.Provider value={{ cart, wish, count: cart.reduce((a, b) => a + b.qty, 0), add, remove, setQty, clear, toggleWish }}>{children}</C.Provider>;
}
export const useStore = () => { const c = useContext(C); if (!c) throw new Error("StoreProvider missing"); return c; };
