"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Lock, QrCode, Smartphone, Tag } from "lucide-react";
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

type OrderItemSnap = {
  product_name: string;
  size?: string;
  color?: string;
  qty: number;
  price: number;
};

type PaymentSession = {
  order_id: string;
  payable_amount: number;
  upi_intent: string;
  qr_url: string;
  address?: Record<string, string>;
  subtotal?: number;
  discount?: number;
  delivery_fee?: number;
  total?: number;
  items?: OrderItemSnap[];
};

export default function Checkout() {
  const t = useTotals();
  const { clear } = useStore();
  const [f, setF] = useState<Record<string, string>>({ country: "India" });
  const [geo, setGeo] = useState<{ lat: number; lng: number } | null>(null);
  const [err, setErr] = useState("");
  const [payErr, setPayErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<PaymentSession | null>(null);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [gateway, setGateway] = useState<"famgateway" | "razorpay">("famgateway");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");

  useEffect(() => {
    const sb = supabaseBrowser();
    sb.auth.getUser().then(({ data }) => setLoggedIn(Boolean(data.user)));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setLoggedIn(Boolean(s?.user)));
    sb.from("store_settings")
      .select("value")
      .eq("key", "payment_gateway")
      .maybeSingle()
      .then(({ data }) => {
        if (data?.value?.active === "razorpay") setGateway("razorpay");
      });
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

  const verifyOrder = useCallback(
    async (sess: PaymentSession) => {
      try {
        const res = await fetch("/api/checkout/famgateway/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order_id: sess.order_id,
            address: sess.address ?? f,
            subtotal: sess.subtotal ?? t.sub,
            discount: sess.discount ?? (appliedCoupon?.discount ?? 0),
            delivery_fee: sess.delivery_fee ?? t.fee,
            total: sess.total ?? finalTotal,
            items:
              sess.items ??
              t.lines.map((l) => ({
                product_name: l.p.name,
                size: l.size,
                color: l.color,
                qty: l.qty,
                price: l.p.price,
              })),
          }),
        });
        const data = await res.json();
        if (res.ok && data.paid) {
          sessionStorage.removeItem("zv-fg-order");
          setConfirmedOrderId(data.order_no || sess.order_id);
          setSession(null);
          clear();
          return true;
        }
      } catch {}
      return false;
    },
    [clear, f, t.sub, t.fee, t.lines, appliedCoupon?.discount, finalTotal]
  );

  // Resume verification if redirected back from FamGateway
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("zv-fg-order");
      if (saved) {
        const parsed = JSON.parse(saved) as PaymentSession;
        if (parsed?.order_id) {
          setSession(parsed);
          verifyOrder(parsed);
        }
      }
    } catch {}
  }, [verifyOrder]);

  // Poll FamGateway verification every 4 seconds while payment session is active
  useEffect(() => {
    if (!session?.order_id || confirmedOrderId) return;
    const id = setInterval(() => {
      verifyOrder(session);
    }, 4000);
    return () => clearInterval(id);
  }, [session, confirmedOrderId, verifyOrder]);

  const startPayment = async () => {
    setPayErr("");
    if (!f.name?.trim() || !f.phone?.trim() || !f.house?.trim() || !f.city?.trim() || !f.pin?.trim()) {
      setPayErr("Please fill in Full name, Mobile number, House/flat, City, and PIN code.");
      return;
    }
    setLoading(true);
    try {
      if (gateway === "razorpay") {
        const res = await fetch("/api/checkout/razorpay/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: finalTotal }),
        });
        const data = await res.json();
        if (!res.ok) {
          setPayErr(data.error || "Razorpay is not ready yet.");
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
        const Rzp = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
        const rzp = new Rzp({
          key: data.key_id,
          amount: data.amount,
          currency: data.currency,
          name: "Zevora",
          order_id: data.order_id,
          prefill: { name: f.name, contact: f.phone },
          handler: async (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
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
              setConfirmedOrderId(vData.order_no || resp.razorpay_payment_id);
              clear();
            } else {
              setPayErr(vData.error || "Razorpay payment verification failed.");
            }
          },
        });
        rzp.open();
        return;
      }

      const res = await fetch("/api/checkout/famgateway/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: finalTotal,
          lines: t.lines.map((l) => ({ slug: l.slug, qty: l.qty })),
          address: f,
          couponCode: appliedCoupon?.code,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPayErr(data.error || "Unable to initiate FamGateway payment.");
        return;
      }
      const nextSession: PaymentSession = {
        order_id: data.order_id,
        payable_amount: data.payable_amount ?? finalTotal,
        upi_intent: data.upi_intent ?? "",
        qr_url: data.qr_url ?? "",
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
      };
      sessionStorage.setItem("zv-fg-order", JSON.stringify(nextSession));
      setSession(nextSession);
    } catch {
      setPayErr("Network error while connecting to payment gateway.");
    } finally {
      setLoading(false);
    }
  };

  if (confirmedOrderId) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
          <h1 className="mt-4 font-display text-3xl font-bold">Payment Confirmed</h1>
          <p className="mt-2 text-sm text-ink/70">
            Thank you for your order! Your payment has been verified.
          </p>
          <p className="mt-4 inline-block rounded-full bg-fog px-4 py-1.5 text-xs font-medium text-ink">
            Reference ID: {confirmedOrderId}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/account/orders" className="btn">View orders</Link>
            <Link href="/shop" className="btn-ghost">Continue shopping</Link>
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
    <section className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-[1fr_360px] md:px-8">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">Delivery address</h1>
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

      <aside className="h-fit rounded-3xl bg-white p-6 text-sm">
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
            onChange={(e) => setCouponInput(e.target.value)}
          />
          <button
            type="button"
            onClick={applyCoupon}
            className="flex items-center gap-1 rounded-xl border border-ink/20 px-3 text-xs font-medium hover:bg-ink hover:text-white"
          >
            <Tag className="h-3.5 w-3.5" /> Apply
          </button>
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

        {!session ? (
          loggedIn === false ? (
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
            <>
              <button
                className="btn mt-6 w-full gap-2"
                onClick={startPayment}
                disabled={loading || loggedIn === null}
              >
                {(loading || loggedIn === null) && <Loader2 className="h-4 w-4 animate-spin" />}
                {loggedIn === null
                  ? "Checking account..."
                  : loading
                  ? "Starting payment..."
                  : gateway === "razorpay"
                  ? `Pay ${inr(finalTotal)} with Razorpay`
                  : `Pay ${inr(finalTotal)} with UPI`}
              </button>
              <p className="mt-3 text-center text-xs text-ink/50">
                {gateway === "razorpay"
                  ? "Secured by Razorpay."
                  : "Secured by FamGateway UPI (0% fee, instant verification)."}
              </p>
            </>
          )
        ) : (
          <div className="mt-6 rounded-2xl border border-ink/10 bg-fog/60 p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-semibold text-ink">
                <QrCode className="h-4 w-4" /> Complete UPI Payment
              </span>
              <span className="text-xs font-medium text-ink/60">
                {inr(session.payable_amount)}
              </span>
            </div>

            {session.qr_url && (
              <div className="mt-3 flex justify-center rounded-2xl bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={session.qr_url}
                  alt="FamGateway UPI QR Code"
                  className="h-44 w-44 rounded-lg object-contain"
                />
              </div>
            )}

            {session.upi_intent && (
              <div className="mt-3">
                <a href={session.upi_intent} className="btn w-full gap-2 text-center">
                  <Smartphone className="h-4 w-4" /> Pay via UPI App
                </a>
              </div>
            )}

            <p className="mt-3 text-center text-[11px] text-ink/55">
              Payment status is checked automatically.
            </p>
          </div>
        )}
      </aside>
    </section>
  );
}
