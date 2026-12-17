"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { seasons, SeasonKey } from "@/config/brand";

const keys = Object.keys(seasons) as SeasonKey[];
const words = ["Style", "Without", "Season"];

export default function SeasonHero() {
  const [i, setI] = useState(0); const [auto, setAuto] = useState(true);
  useEffect(() => { if (!auto) return; const t = setInterval(() => setI((v) => (v + 1) % keys.length), 5500); return () => clearInterval(t); }, [auto]);
  const k = keys[i]; const s = seasons[k];
  const style = { ["--season" as string]: s.season, ["--season-soft" as string]: s.soft } as React.CSSProperties;
  return (
    <section style={style} className="season-shift relative overflow-hidden bg-season-soft">
      <motion.div aria-hidden className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-season/20 season-shift" animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 md:items-center md:px-8 md:py-24">
        <div>
          <h1 className="font-display text-[clamp(2.5rem,12vw,4.25rem)] font-extrabold leading-[0.95] tracking-tight lg:text-[5rem] xl:text-[6.25rem]">
            {words.map((w, n) => (
              <span key={w} className="block overflow-hidden pb-1">
                <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.15 + n * 0.12, ease: [0.16, 1, 0.3, 1] }}>{w}</motion.span>
              </span>
            ))}
          </h1>
          <div className="mt-6 h-14 max-w-sm text-lg">
            <AnimatePresence mode="wait">
              <motion.p key={k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }}>{s.line}</motion.p>
            </AnimatePresence>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pick a season">
            {keys.map((x, n) => (
              <button key={x} role="tab" aria-selected={n === i} onClick={() => { setAuto(false); setI(n); }}
                className={`rounded-full px-5 py-2 text-sm font-medium transition ${n === i ? "bg-ink text-white" : "bg-white/80 text-ink hover:bg-white"}`}>{seasons[x].label}</button>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/collections/${k}`} className="inline-flex rounded-full bg-season px-8 py-3.5 text-sm font-semibold text-white season-shift">Shop {s.label}</Link>
            <Link href="/new-arrivals" className="btn-ghost">New arrivals</Link>
          </div>
        </div>
        <div className="relative mx-auto aspect-[4/5] w-full max-w-md" aria-hidden>
          <motion.div className="season-shift absolute inset-0 rounded-[2.5rem] bg-season" animate={{ rotate: [-2, 2, -2] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }} />
          <motion.div className="absolute inset-6 rounded-[2rem] bg-white/25" animate={{ y: [0, -14, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} />
          <motion.div className="absolute bottom-8 left-[-8%] rounded-2xl bg-white px-5 py-4 shadow-xl" animate={{ y: [0, 12, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}>
            <p className="font-display text-sm font-bold">{s.label} edit</p><p className="text-xs text-ink/60">Replace with campaign photo</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
