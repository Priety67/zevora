"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/data";

export default function BannerSlider({ banners }: { banners: Banner[] }) {
  const n = banners.length; const [i, setI] = useState(0); const [paused, setPaused] = useState(false); const startX = useRef<number | null>(null);
  useEffect(() => { if (n < 2 || paused) return; const t = setInterval(() => setI((v) => (v + 1) % n), 5500); return () => clearInterval(t); }, [n, paused]);
  const go = (d: number) => setI((v) => (v + d + n) % n);
  return (
    <section aria-roledescription="carousel" aria-label="Featured offers" className="relative overflow-hidden bg-ink" style={{ touchAction: "pan-y" }}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onPointerDown={(e) => { startX.current = e.clientX; setPaused(true); }}
      onPointerUp={(e) => { if (startX.current !== null) { const dx = e.clientX - startX.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); } startX.current = null; setPaused(false); }}
      onPointerCancel={() => { startX.current = null; setPaused(false); }}>
      <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
        {banners.map((b, k) => (
          <div key={b.id} role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${n}`} aria-hidden={k !== i} className="relative aspect-[4/5] w-full shrink-0 md:aspect-[96/35]">
            <picture>
              {b.mobile && <source media="(max-width: 767px)" srcSet={b.mobile} />}
              <img src={b.image} alt={b.title} loading={k === 0 ? "eager" : "lazy"} draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" />
            </picture>
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent md:bg-gradient-to-r md:from-black/55 md:via-black/15 md:to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 pb-14 text-white md:inset-y-0 md:flex md:max-w-xl md:flex-col md:justify-center md:p-14">
              {b.title && <h2 className="font-display text-3xl font-extrabold leading-tight md:text-5xl">{b.title}</h2>}
              {b.subtitle && <p className="mt-2 text-sm text-white/85 md:text-lg">{b.subtitle}</p>}
              {b.link && <Link href={b.link} tabIndex={k === i ? 0 : -1} className="mt-5 inline-flex w-fit rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink">{b.cta || "Shop now"}</Link>}
            </div>
          </div>
        ))}
      </div>
      {n > 1 && (<>
        <button onClick={() => go(-1)} aria-label="Previous banner" className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 md:flex"><ChevronLeft size={22} /></button>
        <button onClick={() => go(1)} aria-label="Next banner" className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 md:flex"><ChevronRight size={22} /></button>
        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
          {banners.map((b, k) => (<button key={b.id} onClick={() => setI(k)} aria-label={`Go to banner ${k + 1}`} aria-current={k === i} className={`h-2 rounded-full transition-all ${k === i ? "w-6 bg-white" : "w-2 bg-white/50"}`} />))}
        </div>
      </>)}
    </section>
  );
}
