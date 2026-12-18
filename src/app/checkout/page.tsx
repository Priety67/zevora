"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, MapPin } from "lucide-react";
import { inr } from "@/lib/data";
import { useTotals } from "@/lib/totals";

const INDIA_STATES_UTS = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

const fields = [
  ["name", "Full name"],
  ["phone", "Mobile number (10 digits)"],
  ["house", "House or flat number"],
  ["street", "Street"],
  ["area", "Area"],
  ["landmark", "Landmark"],
  ["city", "City"],
  ["state", "State / UT"],
  ["pin", "PIN code"],
  ["country", "Country"],
] as const;

export default function CheckoutAddressStep() {
  const t = useTotals();
  const router = useRouter();
  const [f, setF] = useState<Record<string, string>>({ country: "India" });
  const [stateOpen, setStateOpen] = useState(false);
  const [geo, setGeo] = useState<{ lat: number; lng: number } | null>(null);
  const [err, setErr] = useState("");
  const [formErr, setFormErr] = useState("");

  useEffect(() => {
    try {
      sessionStorage.removeItem("zv-fg-order");
      const saved = sessionStorage.getItem("zv-checkout-addr");
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, string>;
        setF({ ...parsed, country: "India" });
      }
    } catch {}
  }, []);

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

  const nextStep = () => {
    setFormErr("");
    if (!f.name?.trim() || !f.house?.trim() || !f.city?.trim() || !f.state?.trim()) {
      setFormErr("Please fill in Full name, House/flat, City, and State.");
      return;
    }
    if (!/^\d{10}$/.test(f.phone ?? "")) {
      setFormErr("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!/^\d{6}$/.test(f.pin ?? "")) {
      setFormErr("Please enter a valid 6-digit PIN code.");
      return;
    }
    try {
      sessionStorage.setItem("zv-checkout-addr", JSON.stringify({ ...f, country: "India" }));
    } catch {}
    router.push("/checkout/summary");
  };

  if (t.lines.length === 0) {
    return (
      <div className="px-4 py-24 text-center">
        <p>Your bag is empty.</p>
        <Link href="/shop" className="btn mt-6">Shop now</Link>
      </div>
    );
  }

  const stateQuery = (f.state ?? "").trim().toLowerCase();
  const matchedStates = stateQuery
    ? INDIA_STATES_UTS.filter((s) => s.toLowerCase().startsWith(stateQuery)).concat(
        INDIA_STATES_UTS.filter(
          (s) => !s.toLowerCase().startsWith(stateQuery) && s.toLowerCase().includes(stateQuery)
        )
      )
    : INDIA_STATES_UTS;

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 md:px-8">
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink/50">
        <span className="whitespace-nowrap rounded-full bg-ink px-3 py-1 text-white">1. Address</span>
        <span>&rarr;</span>
        <span className="whitespace-nowrap">2. Summary &amp; Coupon</span>
        <span>&rarr;</span>
        <span className="whitespace-nowrap">3. Pay</span>
      </div>

      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">Delivery address</h1>
      <p className="mt-1 text-sm text-ink/60">
        Step 1 of 2 — Fill your delivery details, then review your bill &amp; apply coupons.
      </p>

      <div className="mt-6 rounded-3xl bg-white p-6">
        <button type="button" className="btn-ghost gap-2" onClick={locate}>
          <MapPin className="h-4 w-4" /> Use my current location
        </button>
        <p className="mt-2 text-xs text-ink/60">
          Your browser will ask permission. Location is optional and used only to help the courier find you.
        </p>
        {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}
        {geo && (
          <div className="mt-4">
            <iframe
              title="Selected location"
              className="h-52 w-full rounded-2xl border-0"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${geo.lng - 0.004}%2C${geo.lat - 0.003}%2C${geo.lng + 0.004}%2C${geo.lat + 0.003}&layer=mapnik&marker=${geo.lat}%2C${geo.lng}`}
            />
            <p className="mt-2 text-xs text-ink/60">
              Pin: {geo.lat.toFixed(5)}, {geo.lng.toFixed(5)}. Confirm the address below.
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-3 rounded-3xl bg-white p-6 md:grid-cols-2">
        {fields.map(([k, l]) => {
          if (k === "phone") {
            return (
              <label key={k} className="text-sm">
                <span className="mb-1 block">{l}</span>
                <input
                  className="field"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  placeholder="10-digit mobile number"
                  value={f.phone ?? ""}
                  onChange={(e) =>
                    setF({ ...f, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })
                  }
                />
              </label>
            );
          }
          if (k === "pin") {
            return (
              <label key={k} className="text-sm">
                <span className="mb-1 block">{l}</span>
                <input
                  className="field"
                  type="tel"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  placeholder="6-digit PIN"
                  value={f.pin ?? ""}
                  onChange={(e) =>
                    setF({ ...f, pin: e.target.value.replace(/\D/g, "").slice(0, 6) })
                  }
                />
              </label>
            );
          }
          if (k === "state") {
            return (
              <div key={k} className="relative text-sm">
                <label className="block">
                  <span className="mb-1 block">{l}</span>
                  <input
                    className="field"
                    placeholder="Type or select State / UT"
                    value={f.state ?? ""}
                    onFocus={() => setStateOpen(true)}
                    onBlur={() => setTimeout(() => setStateOpen(false), 180)}
                    onChange={(e) => {
                      setF({ ...f, state: e.target.value });
                      setStateOpen(true);
                    }}
                  />
                </label>
                {stateOpen && matchedStates.length > 0 && (
                  <ul className="absolute left-0 right-0 top-[72px] z-30 max-h-52 overflow-y-auto rounded-2xl border border-ink/15 bg-white py-1 shadow-lg">
                    {matchedStates.map((st) => (
                      <li key={st}>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setF({ ...f, state: st });
                            setStateOpen(false);
                          }}
                          className="w-full px-4 py-2 text-left text-sm hover:bg-fog"
                        >
                          {st}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          }
          if (k === "country") {
            return (
              <label key={k} className="text-sm">
                <span className="mb-1 flex items-center gap-1">
                  {l} <Lock className="h-3 w-3 text-ink/50" />
                </span>
                <input
                  className="field cursor-not-allowed bg-fog/70 font-medium text-ink/70"
                  value="India"
                  readOnly
                />
              </label>
            );
          }
          return (
            <label key={k} className="text-sm">
              <span className="mb-1 block">{l}</span>
              <input
                className="field"
                value={f[k] ?? ""}
                onChange={(e) => setF({ ...f, [k]: e.target.value })}
              />
            </label>
          );
        })}
      </div>

      {formErr && (
        <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {formErr}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-5">
        <div>
          <p className="text-xs text-ink/60">Payable estimate ({t.lines.length} item{t.lines.length > 1 ? "s" : ""})</p>
          <p className="font-display text-xl font-bold">{inr(t.total)}</p>
        </div>
        <button type="button" onClick={nextStep} className="btn gap-2">
          Continue to Order Summary <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
