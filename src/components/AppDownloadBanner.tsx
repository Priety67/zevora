"use client";
import { useEffect, useState } from "react";
import { Download, Smartphone, X } from "lucide-react";

export default function AppDownloadBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (typeof navigator === "undefined") return;
    // Never show inside the Zevora Android App
    if (navigator.userAgent.includes("ZevoraApp")) return;
    try {
      if (localStorage.getItem("zv-app-banner-dismissed") === "1") return;
    } catch {}
    const t = setTimeout(() => setShow(true), 2500);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  const dismiss = () => {
    try {
      localStorage.setItem("zv-app-banner-dismissed", "1");
    } catch {}
    setShow(false);
  };

  return (
    <div className="border-b border-ink/10 bg-ink px-4 py-2.5 text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-center gap-2.5">
          <Smartphone className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>Get the <b>Zevora Android App</b> for faster checkout &amp; order alerts</span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="https://update.zevoraclothes.shop"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-ink transition hover:opacity-90"
          >
            <Download className="h-3.5 w-3.5" /> Download App
          </a>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss"
            className="rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
