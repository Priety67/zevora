"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, CreditCard, MapPin, ShoppingBag, Sparkles } from "lucide-react";

const OUTFITS = [
  { name: "Olive Puffer Jacket", price: "Rs. 1,999", img: "/demo/banner-winter-d.jpg" },
  { name: "Summer Linen Dress", price: "Rs. 1,499", img: "/demo/banner-summer-d.jpg" },
  { name: "Monsoon Storm Shell", price: "Rs. 1,799", img: "/demo/banner-monsoon-d.jpg" },
];

export default function MotionOrderDemo() {
  const [step, setStep] = useState(0); // 0: pick outfit, 1: address, 2: pay, 3: confirmed
  const [outfitIdx, setOutfitIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStep((prev) => {
        const next = (prev + 1) % 4;
        if (next === 0) setOutfitIdx((o) => (o + 1) % OUTFITS.length);
        return next;
      });
    }, 2400);
    return () => clearInterval(id);
  }, []);

  const item = OUTFITS[outfitIdx];

  return (
    <div className="relative mx-auto w-full max-w-[340px] rounded-[2rem] border-4 border-white/90 bg-white p-4 shadow-2xl">
      {/* Top status bar */}
      <div className="mb-3 flex items-center justify-between text-[11px] font-semibold text-ink/60">
        <span className="flex items-center gap-1 text-ink">
          <Sparkles className="h-3.5 w-3.5 text-season" /> Live Order Preview
        </span>
        <div className="flex gap-1">
          {[0, 1, 2, 3].map((n) => (
            <span
              key={n}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                step === n ? "w-4 bg-ink" : "w-1.5 bg-ink/20"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Animated stage */}
      <div className="relative h-64 overflow-hidden rounded-2xl bg-fog/70 p-3.5">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35 }}
              className="flex h-full flex-col justify-between"
            >
              <div className="relative h-32 overflow-hidden rounded-xl bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.img} alt={item.name} className="h-full w-full object-cover" />
                <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-ink">
                  {item.price}
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-ink">{item.name}</p>
                <div className="mt-1.5 flex items-center gap-1.5">
                  {["S", "M", "L", "XL"].map((sz) => (
                    <span
                      key={sz}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                        sz === "M" ? "bg-ink text-white" : "bg-white text-ink/70"
                      }`}
                    >
                      {sz}
                    </span>
                  ))}
                </div>
              </div>
              <motion.div
                animate={{ scale: [1, 0.96, 1] }}
                transition={{ duration: 0.9, repeat: Infinity }}
                className="flex items-center justify-center gap-1.5 rounded-full bg-ink py-2 text-xs font-semibold text-white"
              >
                <ShoppingBag className="h-3.5 w-3.5" /> Add to Bag
              </motion.div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35 }}
              className="flex h-full flex-col justify-between"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                <MapPin className="h-4 w-4 text-season" /> 1. Delivery Address
              </div>
              <div className="space-y-2 text-[11px]">
                <div className="rounded-xl bg-white px-3 py-2 font-medium text-ink shadow-sm">
                  Ranjan Kumar &middot; 9288685064
                </div>
                <div className="rounded-xl bg-white px-3 py-2 text-ink/75 shadow-sm">
                  Sec 2B, Bokaro Steel City, Jharkhand
                </div>
                <div className="flex gap-2">
                  <span className="flex-1 rounded-xl bg-white px-3 py-1.5 text-ink/75 shadow-sm">PIN: 827001</span>
                  <span className="rounded-xl bg-white px-3 py-1.5 font-semibold text-ink shadow-sm">India</span>
                </div>
              </div>
              <motion.div
                animate={{ scale: [1, 0.96, 1] }}
                transition={{ duration: 0.9, repeat: Infinity }}
                className="rounded-full bg-ink py-2 text-center text-xs font-semibold text-white"
              >
                Continue to Summary &rarr;
              </motion.div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35 }}
              className="flex h-full flex-col justify-between"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                <CreditCard className="h-4 w-4 text-season" /> 2. Order Summary &amp; Pay
              </div>
              <div className="space-y-1.5 rounded-2xl bg-white p-3 text-[11px] shadow-sm">
                <div className="flex justify-between">
                  <span>{item.name} (M)</span>
                  <span className="font-semibold">{item.price}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon ZEVORA10</span>
                  <span>-Rs. 200</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span>Free</span>
                </div>
                <div className="flex justify-between border-t border-ink/10 pt-1.5 font-bold text-ink">
                  <span>Grand Total</span>
                  <span>Verified UPI</span>
                </div>
              </div>
              <motion.div
                animate={{ scale: [1, 0.96, 1] }}
                transition={{ duration: 0.9, repeat: Infinity }}
                className="rounded-full bg-emerald-600 py-2 text-center text-xs font-semibold text-white"
              >
                Pay Securely with UPI / Card
              </motion.div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="flex h-full flex-col items-center justify-center text-center"
            >
              <motion.div
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"
              >
                <CheckCircle2 className="h-10 w-10" />
              </motion.div>
              <p className="mt-3 font-display text-base font-bold text-ink">Order Confirmed!</p>
              <p className="mt-1 text-[11px] text-ink/65">Order #ZV-1042 &middot; Email &amp; Tracking Sent</p>
              <span className="mt-3 rounded-full bg-white px-3 py-1 text-[10px] font-semibold text-emerald-700 shadow-sm">
                Delivered in 3-7 days
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
