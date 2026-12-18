"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Frown,
  Loader2,
  Lock,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Tag,
  X,
} from "lucide-react";
import { inr } from "@/lib/data";
import { useTotals } from "@/lib/totals";
import { useStore } from "@/lib/store";
import { supabaseBrowser } from "@/lib/supabase/client";

function playSuccessSound() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.001, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.34);
    });
  } catch {}
}

export default function CheckoutSummaryPage() {
  const t = useTotals();
  const router = useRouter();
  const { clear } = useStore();
  const [addr, setAddr] = useState<Record<string, string> | null>(null);
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [userEmail, setUserEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [payErr, setPayErr] = useState("");
  const [cancelled, setCancelled] = useState(false);
  const [confirmedOrderNo, setConfirmedOrderNo] = useState<string | null>(null);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("zv-checkout-addr");
      if (!saved) {
        router.replace("/checkout");
        return;
      }
      setAddr(JSON.parse(saved));
    } catch {
      router.replace("/checkout");
    }

    const sb = supabaseBrowser();
    sb.auth.getUser().then(({ data }) => {
      setLoggedIn(Boolean(data.user));
      if (data.user?.email) setUserEmail(data.user.email);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => {
      setLoggedIn(Boolean(s?.user));
      if (s?.user?.email) setUserEmail(s.user.email);
    });
    return () => sub.subscription.unsubscribe();
  }, [router]);

  const finalTotal = Math.max(1, t.total - (appliedCoupon?.discount ?? 0));

  const applyCoupon = async () => {
    setCouponMsg("");
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const { data, error } = await supabaseBrowser()
      .from("coupons")
      .select("code,discount_type,discount_value,min_order,active")
      .eq("code", code)
      .eq("active", true)
      .maybeSingle();
    if (error || !data) {
      setAppliedCoupon(null);
      setCouponMsg("Invalid or expired coupon code.");
      return;
    }
    if (t.sub < Number(data.min_order ?? 0)) {
      setAppliedCoupon(null);
      setCouponMsg(`Minimum order of ${inr(Number(data.min_order))} required.`);
      return;
    }
    const off =
      data.discount_type === "percent"
        ? Math.round((t.sub * Number(data.discount_value)) / 100)
        : Number(data.discount_value);
    const discount = Math.min(t.sub, Math.max(0, off));
    setAppliedCoupon({ code: data.code, discount });
    setCouponMsg(`Applied ${data.code}: -${inr(discount)}`);
  };

  const startRazorpay = async () => {
    if (!addr) return;
    setPayErr("");
    setCancelled(false);
    setLoading(true);
    try {
      const res = await fetch("/api/checkout/razorpay/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: finalTotal,
          lines: t.lines.map((l) => ({ slug: l.slug, qty: l.qty })),
          couponCode: appliedCoupon?.code,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPayErr(data.error || "Unable to initiate Razorpay payment.");
        return;
      }

      await new Promise<void>((resolve, reject) => {
        if ((window as unknown as { Razorpay?: unknown }).Razorpay) return resolve();
        const s = document.createElement("script");
        s.src = "https://checkout.razorpay.com/v1/checkout.js";
        s.onload = () => resolve();
        s.onerror = () => reject(new Error("Could not load Razorpay Checkout."));
        document.body.appendChild(s);
      });

      const Rzp = (
        window as unknown as {
          Razorpay: new (opts: Record<string, unknown>) => {
            open: () => void;
            on: (ev: string, cb: (r: { error?: { description?: string } }) => void) => void;
          };
        }
      ).Razorpay;

      let paidHandled = false;
      const rzp = new Rzp({
        key: data.key_id,
        amount: data.amount,
        currency: data.currency,
        name: "Zevora",
        image: "https://zevoraclothes.shop/logo.jpg",
        description: `Order (${t.lines.length} item${t.lines.length > 1 ? "s" : ""})`,
        order_id: data.order_id,
        prefill: { name: addr.name, contact: addr.phone, ...(userEmail ? { email: userEmail } : {}) },
        config: {
          display: {
            blocks: {
              upi: {
                name: "All UPI Apps, UPI ID & QR",
                instruments: [{ method: "upi", flows: ["intent", "collect", "qr"] }],
              },
            },
            sequence: ["block.upi", "card", "netbanking", "wallet", "emi"],
            preferences: { show_default_blocks: true },
          },
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            if (!paidHandled) setCancelled(true);
          },
        },
        theme: { color: "#15181C" },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          paidHandled = true;
          setCancelled(false);
          setLoading(true);
          try {
            const vRes = await fetch("/api/checkout/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...resp,
                address: addr,
                subtotal: t.sub,
                discount: appliedCoupon?.discount ?? 0,
                delivery_fee: t.fee,
                total: finalTotal,
                items: t.lines.map((l) => ({
                  product_name: l.p.name,
                  size: l.size,
                  color: l.color,
                  qty: l.qty,
                  price: l.p.price,
                })),
              }),
            });
            const vData = await vRes.json();
            if (vRes.ok && vData.paid) {
              playSuccessSound();
              sessionStorage.removeItem("zv-checkout-addr");
              setConfirmedOrderNo(vData.order_no || resp.razorpay_payment_id);
              clear();
              setTimeout(() => {
                router.push("/account/orders");
              }, 2500);
            } else {
              setPayErr(vData.error || "Payment verification failed.");
            }
          } catch {
            setPayErr("Network error while verifying payment.");
          } finally {
            setLoading(false);
          }
        },
      });
      rzp.on("payment.failed", (resp) => {
        setLoading(false);
        setCancelled(true);
        if (resp?.error?.description) setPayErr(resp.error.description);
      });
      rzp.open();
    } catch (e) {
      setPayErr(e instanceof Error ? e.message : "Network error while connecting to Razorpay.");
    } finally {
      setLoading(false);
    }
  };

  if (confirmedOrderNo) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-100/70">
            <CheckCircle2 className="h-12 w-12 animate-bounce text-emerald-600" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold">Order Confirmed!</h1>
          <p className="mt-2 text-sm text-ink/70">
            Thank you for shopping with Zevora! Your Razorpay payment has been verified.
          </p>
          <p className="mt-4 inline-block rounded-full bg-fog px-4 py-1.5 text-xs font-semibold text-ink">
            Order ID: {confirmedOrderNo}
          </p>
          <p className="mt-2 text-xs text-ink/50">Redirecting to My Orders...</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/account/orders" className="btn">Track in My Orders</Link>
            <Link href="/shop" className="btn-ghost">Continue shopping</Link>
          </div>
        </div>
      </section>
    );
  }

  if (cancelled) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 ring-8 ring-amber-100/60">
            <Frown className="h-11 w-11 text-amber-600" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold">Payment Cancelled</h1>
          <p className="mt-2 text-sm text-ink/70">
            Oops, your payment wasn&apos;t completed. Don&apos;t worry — no money was deducted and your items are still safe in your bag.
          </p>
          {payErr && (
            <p className="mt-3 rounded-2xl bg-red-50 px-3 py-2 text-xs text-red-700">{payErr}</p>
          )}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={startRazorpay} className="btn gap-2">
              <RotateCcw className="h-4 w-4" /> Try payment again
            </button>
            <button type="button" onClick={() => setCancelled(false)} className="btn-ghost">
              Back to bill
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (t.lines.length === 0) {
    return (
      <div className="px-4 py-24 text-center">
        <p>Your bag is empty.</p>
        <Link href="/shop" className="btn mt-6">Shop now</Link>
      </div>
    );
  }

  if (!addr) {
    return (
      <div className="px-4 py-24 text-center text-sm text-ink/60">Loading order summary...</div>
    );
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-10 md:px-8">
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink/50">
        <span className="whitespace-nowrap">1. Address</span>
        <span>&rarr;</span>
        <span className="whitespace-nowrap rounded-full bg-ink px-3 py-1 text-white">2. Summary &amp; Pay</span>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold tracking-tight">Order Summary</h1>
        <Link href="/checkout" className="flex items-center gap-1 text-xs font-medium underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Edit address
        </Link>
      </div>

      {/* Delivery address card */}
      <div className="mt-5 rounded-3xl bg-white p-5 text-sm">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-semibold">
            <MapPin className="h-4 w-4 text-ink/70" /> Delivering to {addr.name}
          </span>
          <span className="text-xs text-ink/60">+91 {addr.phone}</span>
        </div>
        <p className="mt-1.5 text-xs text-ink/70">
          {[addr.house, addr.street, addr.area, addr.landmark, addr.city, addr.state, addr.pin, "India"]
            .filter(Boolean)
            .join(", ")}
        </p>
      </div>

      {/* Full bill card */}
      <div className="mt-4 rounded-3xl bg-white p-6 text-sm shadow-sm">
        <h2 className="font-display text-xl font-bold">Bill Details</h2>
        <ul className="mt-4 space-y-2.5">
          {t.lines.map((l) => (
            <li key={l.i} className="flex justify-between">
              <span>
                {l.p.name} <span className="text-ink/55">({l.size}, {l.color}) &times; {l.qty}</span>
              </span>
              <span className="font-medium">{inr(l.p.price * l.qty)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex gap-2">
          <input
            className="field !py-2 text-xs uppercase"
            placeholder="Enter coupon code"
            value={couponInput}
            disabled={Boolean(appliedCoupon)}
            onChange={(e) => setCouponInput(e.target.value)}
          />
          {appliedCoupon ? (
            <button
              type="button"
              onClick={() => {
                setAppliedCoupon(null);
                setCouponInput("");
                setCouponMsg("Coupon removed.");
              }}
              className="flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 text-xs font-medium text-red-700 hover:bg-red-100"
            >
              <X className="h-3.5 w-3.5" /> Remove
            </button>
          ) : (
            <button
              type="button"
              onClick={applyCoupon}
              className="flex items-center gap-1 rounded-xl border border-ink/20 px-3 text-xs font-medium hover:bg-ink hover:text-white"
            >
              <Tag className="h-3.5 w-3.5" /> Apply
            </button>
          )}
        </div>
        {couponMsg && <p className="mt-1.5 text-xs text-ink/70">{couponMsg}</p>}

        <dl className="mt-4 space-y-2 border-t border-ink/10 pt-4">
          <div className="flex justify-between"><dt>Items subtotal</dt><dd>{inr(t.sub)}</dd></div>
          {appliedCoupon && (
            <div className="flex justify-between text-emerald-700">
              <dt>Coupon ({appliedCoupon.code})</dt>
              <dd>-{inr(appliedCoupon.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between"><dt>Delivery fee</dt><dd>{t.fee === 0 ? "Free" : inr(t.fee)}</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-bold">
            <dt>Grand Total</dt>
            <dd>{inr(finalTotal)}</dd>
          </div>
        </dl>

        {payErr && (
          <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-3 py-2 text-xs text-red-700">
            {payErr}
          </p>
        )}

        {loggedIn === false ? (
          <div className="mt-6 rounded-2xl border border-ink/10 bg-fog/70 p-4 text-center">
            <Lock className="mx-auto h-5 w-5 text-ink/70" />
            <p className="mt-2 font-semibold text-ink">Login required to place order</p>
            <p className="mt-1 text-xs text-ink/60">
              Please log in or create an account to complete your purchase.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Link href="/login?next=/checkout/summary" className="btn w-full text-center">
                Log in to continue
              </Link>
              <Link href="/register?next=/checkout/summary" className="btn-ghost w-full text-center">
                Create account
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-2.5">
            <button
              className="btn w-full gap-2"
              onClick={startRazorpay}
              disabled={loading || loggedIn === null}
            >
              {loading || loggedIn === null ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              {loggedIn === null
                ? "Checking account..."
                : loading
                ? "Opening Razorpay..."
                : `Pay ${inr(finalTotal)} Securely`}
            </button>
            <div className="flex flex-wrap justify-center gap-1.5 pt-1 text-[11px] font-medium text-ink/60">
              {["UPI", "Cards", "Netbanking", "Wallets", "EMI"].map((m) => (
                <span key={m} className="rounded-lg border border-ink/10 bg-fog/60 px-2 py-0.5">{m}</span>
              ))}
            </div>
            <div className="flex items-center justify-center gap-1.5 pt-1 text-xs text-ink/55">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>100% Secure Payments by Razorpay</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
