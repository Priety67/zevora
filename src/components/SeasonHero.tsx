"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Shirt } from "lucide-react";
import { seasons, SeasonKey } from "@/config/brand";

const keys = Object.keys(seasons) as SeasonKey[];
const words = ["Style", "Without", "Season"];

const HERO_META: Record<SeasonKey, { img: string; tag: string; badge: string }> = {
  winter: { img: "/demo/banner-winter-d.jpg", tag: "240 GSM Fleece & Puffer Jackets", badge: "Winter Drop '26" },
  summer: { img: "/demo/banner-summer-d.jpg", tag: "Breathable Linen & Heavy Tees", badge: "Summer Edit '26" },
  monsoon: { img: "/demo/banner-monsoon-d.jpg", tag: "Quick-Dry & Storm Shells", badge: "Monsoon Ready" },
};

export default function SeasonHero() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setI((v) => (v + 1) % keys.length), 5500);
    return () => clearInterval(t);
  }, [auto]);

  const k = keys[i];
  const s = seasons[k];
  const meta = HERO_META[k];
  const style = { ["--season" as string]: s.season, ["--season-soft" as string]: s.soft } as React.CSSProperties;

  return (
    <section style={style} className="season-shift relative overflow-hidden bg-season-soft">
      <motion.div
        aria-hidden
        className="season-shift absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-season/25 blur-2xl"
        animate={{ scale: [1, 1.15, 1], rotate: [0, 12, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="season-shift absolute -bottom-32 -left-32 h-[360px] w-[360px] rounded-full bg-season/15 blur-2xl"
        animate={{ scale: [1, 1.12, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-2 md:items-center md:gap-12 md:px-8 md:py-16">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-1.5 text-xs font-semibold text-ink shadow-sm backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-season" />
            <span>Zevora Clothes &middot; {meta.badge}</span>
          </motion.div>

          <h1 className="font-display text-[clamp(2.2rem,10vw,4rem)] font-extrabold leading-[0.95] tracking-tight lg:text-[4.75rem]">
            {words.map((w, n) => (
              <span key={w} className="block overflow-hidden pb-1">
                <motion.span
                  className="block"
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.85, delay: 0.1 + n * 0.12, ease: [0.16, 1, 0.3, 1] }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>

          <div className="mt-4 h-11 max-w-sm text-base text-ink/80 md:text-lg">
            <AnimatePresence mode="wait">
              <motion.p
                key={k}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
              >
                {s.line}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pick a season">
            {keys.map((x, n) => (
              <button
                key={x}
                role="tab"
                aria-selected={n === i}
                onClick={() => {
                  setAuto(false);
                  setI(n);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition md:px-5 md:py-2 md:text-sm ${
                  n === i ? "bg-ink text-white shadow-sm" : "bg-white/80 text-ink hover:bg-white"
                }`}
              >
                {seasons[x].label}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3 md:mt-8">
            <Link
              href={`/collections/${k}`}
              className="season-shift inline-flex items-center gap-2 rounded-full bg-season px-6 py-3 text-xs font-semibold text-white shadow-md transition hover:opacity-95 md:px-8 md:py-3.5 md:text-sm"
            >
              <Shirt className="h-4 w-4" /> Shop {s.label}
            </Link>
            <Link href="/new-arrivals" className="btn-ghost bg-white/60 !px-6 !py-3 text-xs md:!text-sm">
              New arrivals
            </Link>
          </div>
        </div>

        <div className="relative mx-auto aspect-[4/3] w-full max-w-md md:aspect-[4/5]" aria-hidden>
          <motion.div
            className="season-shift absolute inset-0 rounded-[2rem] bg-season/90 md:rounded-[2.5rem]"
            animate={{ rotate: [-1.5, 1.5, -1.5] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="relative h-full w-full overflow-hidden rounded-[1.85rem] border-4 border-white/80 bg-ink/10 shadow-2xl md:rounded-[2.25rem]">
            <AnimatePresence mode="wait">
              <motion.img
                key={meta.img}
                src={meta.img}
                alt={`${s.label} collection`}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="h-full w-full object-cover"
              />
            </AnimatePresence>
          </div>

          <motion.div
            className="absolute -left-2 bottom-4 rounded-2xl bg-white/95 px-4 py-2.5 shadow-xl backdrop-blur md:-left-4 md:bottom-8 md:px-5 md:py-3.5"
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <p className="font-display text-xs font-bold text-ink md:text-sm">{s.label} Collection</p>
            <p className="text-[11px] text-ink/65 md:text-xs">{meta.tag}</p>
          </motion.div>

          <motion.div
            className="absolute -right-2 top-4 rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-lg md:-right-3 md:top-8 md:px-4 md:py-2 md:text-xs"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            Men &middot; Women &middot; Kids
          </motion.div>
        </div>
      </div>
    </section>
  );
}
