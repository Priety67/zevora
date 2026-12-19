"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/data";

export default function BannerSlider({ banners }: { banners: Banner[] }) {
  const n = banners.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  useEffect(() => {
    if (n < 2 || paused) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 5500);
    return () => clearInterval(t);
  }, [n, paused]);
  const go = (d: number) => setI((v) => (v + d + n) % n);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured offers"
      className="relative mx-3 my-3 overflow-hidden rounded-2xl bg-ink md:mx-auto md:my-6 md:max-w-7xl md:rounded-3xl md:px-0"
      style={{ touchAction: "pan-y" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={(e) => {
        startX.current = e.clientX;
        setPaused(true);
      }}
      onPointerUp={(e) => {
        if (startX.current !== null) {
          const dx = e.clientX - startX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }
        startX.current = null;
        setPaused(false);
      }}
      onPointerCancel={() => {
        startX.current = null;
        setPaused(false);
      }}
    >
      <div
        className="flex transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${i * 100}%)` }}
      >
        {banners.map((b, k) => (
          <div
            key={b.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} of ${n}`}
            aria-hidden={k !== i}
            className="relative h-44 w-full shrink-0 sm:h-52 md:h-auto md:aspect-[96/35]"
          >
            <picture>
              {b.mobile && <source media="(max-width: 767px)" srcSet={b.mobile} />}
              <img
                src={b.image}
                alt={b.title}
                loading={k === 0 ? "eager" : "lazy"}
                draggable={false}
                className="absolute inset-0 h-full w-full select-none object-cover"
              />
            </picture>
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
            <div className="absolute inset-y-0 left-0 flex max-w-[75%] flex-col justify-center p-5 text-white md:max-w-xl md:p-14">
              {b.title && (
                <h2 className="font-display text-xl font-extrabold leading-tight sm:text-2xl md:text-5xl">
                  {b.title}
                </h2>
              )}
              {b.subtitle && (
                <p className="mt-1 line-clamp-2 text-xs text-white/85 md:mt-2 md:text-lg">
                  {b.subtitle}
                </p>
              )}
              {b.link && (
                <Link
                  href={b.link}
                  tabIndex={k === i ? 0 : -1}
                  className="mt-3 inline-flex w-fit rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-ink md:mt-5 md:px-6 md:py-3 md:text-sm"
                >
                  {b.cta || "Shop now"}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
      {n > 1 && (
        <>
          <button
            onClick={() => go(-1)}
            aria-label="Previous banner"
            className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 md:flex"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            onClick={() => go(1)}
            aria-label="Next banner"
            className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 md:flex"
          >
            <ChevronRight size={22} />
          </button>
          <div className="absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5 md:bottom-4 md:gap-2">
            {banners.map((b, k) => (
              <button
                key={b.id}
                onClick={() => setI(k)}
                aria-label={`Go to banner ${k + 1}`}
                aria-current={k === i}
                className={`h-1.5 rounded-full transition-all md:h-2 ${
                  k === i ? "w-5 bg-white md:w-6" : "w-1.5 bg-white/50 md:w-2"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
