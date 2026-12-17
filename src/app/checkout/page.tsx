"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, Frown, Loader2, Lock, RotateCcw, ShieldCheck, Tag, X } from "lucide-react";
import { inr } from "@/lib/data";
import { useTotals } from "@/lib/totals";
import { useStore } from "@/lib/store";
import { supabaseBrowser } from "@/lib/supabase/client";

const fields = [
  ["name", "Full name"],
  ["phone", "Mobile number"],
  ["house", "House or flat number"],
  ["street", "Street"],
  ["area", "Area"],
  ["landmark", "Landmark"],
  ["city", "City"],
  ["state", "State"],
  ["pin", "PIN code"],
  ["country", "Country"],
] as const;

function playSuccessSound() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

export default function Checkout() {
  const t = useTotals();
  const { clear } = useStore();
  const [f, setF] = useState<Record<string, string>>({ country: "India" });
  const [geo, setGeo] = useState<{ lat: number; lng: number } | null>(null);
  const [err, setErr] = useState("");
  const [payErr, setPayErr] = useState("");
  const [cancelled, setCancelled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [confirmedOrderNo, setConfirmedOrderNo] = useState<string | null>(null);
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");

  useEffect(() => {
    try { sessionStorage.removeItem("zv-fg-order"); } catch {}
    const sb = supabaseBrowser();
    sb.auth.getUser().then(({ data }) => setLoggedIn(Boolean(data.user)));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setLoggedIn(Boolean(s?.user)));
    return () => sub.subscription.unsubscribe();
  }, []);

  const finalTotal = Math.max(1, t.total - (appliedCoupon?.discount ?? 0));

  const locate = () => {
    setErr("");
    if (!navigator.geolocation) return setErr("This browser cannot share location. Enter your address below.");
    navigator.geolocation.getCurrentPosition(
      (p) => setGeo({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) =>
        setErr(
          e.code === 1
            ? "Location permission was denied. Enter your address below."
            : "Could not get your location. Enter your address below."
        ),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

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
    setPayErr("");
    setCancelled(false);
    if (!f.name?.trim() || !f.phone?.trim() || !f.house?.trim() || !f.city?.trim() || !f.pin?.trim()) {
      setPayErr("Please fill in Full name, Mobile number, House/flat, City, and PIN code.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/checkout/razorpay/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: finalTotal }),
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
        description: `Order (${t.lines.length} item${t.lines.length > 1 ? "s" : ""})`,
        order_id: data.order_id,
        prefill: { name: f.name, contact: f.phone },
        method: { upi: true, card: true, netbanking: true, wallet: true, emi: true, paylater: true },
        config: {
          display: {
            blocks: {
              upi_qr: { name: "Scan UPI QR", instruments: [{ method: "upi", flows: ["qr"] }] },
              upi_apps: { name: "UPI Apps & ID", instruments: [{ method: "upi", flows: ["intent", "collect"] }] },
            },
            sequence: ["block.upi_qr", "block.upi_apps", "card", "netbanking", "wallet", "emi"],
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
                address: f,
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
              setConfirmedOrderNo(vData.order_no || resp.razorpay_payment_id);
              clear();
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
              Edit address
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

  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-[1fr_380px] md:px-8">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">Checkout</h1>
        <p className="mt-1 text-sm text-ink/60">Enter your delivery address and pay securely with Razorpay.</p>

        <div className="mt-6 rounded-3xl bg-white p-6">
          <button className="btn-ghost" onClick={locate}>Use my current location</button>
          <p className="mt-2 text-xs text-ink/60">
            Your browser will ask permission. Location is optional and used only to help the courier find you.
          </p>
          {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}
          {geo && (
            <div className="mt-4">
              <iframe
                title="Selected location"
                className="h-56 w-full rounded-2xl border-0"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${geo.lng - 0.004}%2C${geo.lat - 0.003}%2C${geo.lng + 0.004}%2C${geo.lat + 0.003}&layer=mapnik&marker=${geo.lat}%2C${geo.lng}`}
              />
              <p className="mt-2 text-xs text-ink/60">
                Pin: {geo.lat.toFixed(5)}, {geo.lng.toFixed(5)}. Confirm the address below.
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 grid gap-3 rounded-3xl bg-white p-6 md:grid-cols-2">
          {fields.map(([k, l]) => (
            <label key={k} className="text-sm">
              <span className="mb-1 block">{l}</span>
              <input
                className="field"
                value={f[k] ?? ""}
                onChange={(e) => setF({ ...f, [k]: e.target.value })}
              />
            </label>
          ))}
        </div>
      </div>

      <aside className="h-fit rounded-3xl bg-white p-6 text-sm shadow-sm">
        <h2 className="font-display text-xl font-bold">Order summary</h2>
        <ul className="mt-4 space-y-2">
          {t.lines.map((l) => (
            <li key={l.i} className="flex justify-between">
              <span>{l.p.name} x {l.qty}</span>
              <span>{inr(l.p.price * l.qty)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex gap-2">
          <input
            className="field !py-2 text-xs uppercase"
            placeholder="Coupon code"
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

        {appliedCoupon && (
          <div className="mt-3 flex justify-between text-emerald-700">
            <span>Coupon ({appliedCoupon.code})</span>
            <span>-{inr(appliedCoupon.discount)}</span>
          </div>
        )}

        <div className="mt-3 flex justify-between">
          <span>Delivery</span>
          <span>{t.fee === 0 ? "Free" : inr(t.fee)}</span>
        </div>
        <div className="mt-3 flex justify-between border-t border-ink/10 pt-3 text-base font-semibold">
          <span>Total</span>
          <span>{inr(finalTotal)}</span>
        </div>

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
              <Link href="/login?next=/checkout" className="btn w-full text-center">
                Log in to continue
              </Link>
              <Link href="/register?next=/checkout" className="btn-ghost w-full text-center">
                Create account
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6">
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
                : `Pay ${inr(finalTotal)}`}
            </button>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5 text-[11px] font-medium text-ink/60">
              {["UPI QR", "Cards", "Netbanking", "Wallets", "EMI"].map((m) => (
                <span key={m} className="rounded-lg border border-ink/10 bg-fog/60 px-2 py-0.5">{m}</span>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink/55">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>100% Secure Payments by Razorpay</span>
            </div>
          </div>
        )}
      </aside>
    </section>
  );
}
