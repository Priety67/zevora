"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Star, CheckCircle2 } from "lucide-react";
import { Product, inr, stockOf } from "@/lib/data";
import { useStore } from "@/lib/store";
import Visual from "./Visual";

type ReviewItem = {
  id: string;
  author_name: string;
  rating: number;
  comment: string;
  verified: boolean;
  created_at: string;
};

export default function ProductClient({ p }: { p: Product }) {
  const { add, wish, toggleWish } = useStore();
  const [size, setSize] = useState("");
  const [color, setColor] = useState(p.colors[0]?.name ?? "");
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [msg, setMsg] = useState("");

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [canReview, setCanReview] = useState(false);
  const [myRating, setMyRating] = useState(5);
  const [myComment, setMyComment] = useState("");
  const [revMsg, setRevMsg] = useState("");
  const [revBusy, setRevBusy] = useState(false);

  const loadSocial = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/products/reviews?slug=${encodeURIComponent(p.slug)}&name=${encodeURIComponent(p.name)}`
      );
      const d = await res.json();
      if (res.ok) {
        setReviews(d.reviews ?? []);
        setAvgRating(Number(d.avgRating ?? 0));
        setOrdersCount(Number(d.ordersCount ?? 0));
        setCanReview(Boolean(d.canReview));
      }
    } catch {}
  }, [p.slug, p.name]);

  useEffect(() => {
    loadSocial();
  }, [loadSocial]);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevMsg("");
    setRevBusy(true);
    try {
      const res = await fetch("/api/products/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: p.slug, name: p.name, rating: myRating, comment: myComment }),
      });
      const d = await res.json();
      if (!res.ok) setRevMsg(d.error || "Could not submit review.");
      else {
        setMyComment("");
        setRevMsg("Thank you! Your verified review has been added.");
        loadSocial();
      }
    } catch {
      setRevMsg("Network error while submitting review.");
    } finally {
      setRevBusy(false);
    }
  };

  const count = p.images.length || p.colors.length || 1;
  const avail = (s: string, c = color) => stockOf(p, s, c);
  const cur = size ? avail(size) : p.stock;
  const out = p.stock <= 0;
  const off = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  const badgeTag = p.trending ? "Trending" : p.best ? "Most Selling" : p.isNew ? "New Arrival" : "";

  const pickColor = (name: string, i: number) => {
    setColor(name);
    if (!p.images.length) setImg(i);
    if (size && avail(size, name) <= 0) setSize("");
    setQty(1);
    setMsg("");
  };

  const addNow = () => {
    if (!size) {
      setMsg("Choose a size first.");
      return false;
    }
    const st = avail(size);
    if (st <= 0) {
      setMsg("This size is out of stock in this colour.");
      return false;
    }
    add({ slug: p.slug, size, color, qty: Math.min(qty, st) });
    setMsg("Added to your bag.");
    return true;
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-white">
            <Visual p={p} i={img} />
            <div className="pointer-events-none absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
              {badgeTag && (
                <span className="rounded-full bg-ink/90 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                  {badgeTag}
                </span>
              )}
              {off > 0 && (
                <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
                  {off}% OFF
                </span>
              )}
            </div>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {Array.from({ length: count }).map((_, i) => (
              <button
                key={i}
                onClick={() => setImg(i)}
                aria-label={`View image ${i + 1}`}
                className={`h-16 w-14 shrink-0 overflow-hidden rounded-xl border-2 ${
                  img === i ? "border-ink" : "border-transparent"
                }`}
              >
                <Visual p={p} i={i} />
              </button>
            ))}
          </div>
        </div>

        <div className="md:sticky md:top-24 md:self-start">
          <h1 className="font-display text-2xl font-bold tracking-tight md:text-4xl">{p.name}</h1>

          <p className="mt-2.5 text-lg md:text-xl">
            <span className="font-semibold">{inr(p.price)}</span>{" "}
            {p.mrp > p.price && <span className="text-ink/45 line-through">{inr(p.mrp)}</span>}{" "}
            {off > 0 && <span className="text-sm font-semibold text-emerald-700 md:text-base">{off}% off</span>}
          </p>

          {/* Rating & Order Count Badges */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-800">
              <Star className="h-3.5 w-3.5 fill-emerald-600 text-emerald-600" />
              {reviews.length > 0 ? `${avgRating} (${reviews.length} review${reviews.length > 1 ? "s" : ""})` : "New · No reviews yet"}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-fog px-3 py-1 font-semibold text-ink/80">
              <ShoppingBag className="h-3.5 w-3.5 text-ink/60" />
              {ordersCount > 0 ? `${ordersCount} ordered` : "Be the first to order"}
            </span>
          </div>

          {p.colors.length > 0 && (
            <>
              <p className="mt-5 text-sm font-semibold">Colour: {color}</p>
              <div className="mt-2 flex gap-2">
                {p.colors.map((c, i) => (
                  <button
                    key={c.name}
                    onClick={() => pickColor(c.name, i)}
                    aria-label={c.name}
                    className={`h-9 w-9 rounded-full border-2 ${
                      color === c.name ? "border-ink" : "border-ink/15"
                    }`}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </>
          )}

          <div className="mt-5 flex items-center justify-between">
            <p className="text-sm font-semibold">Size</p>
            <Link href="/size-guide" className="text-sm underline underline-offset-4">
              Size guide
            </Link>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {p.sizes.map((s) => {
              const ok = avail(s) > 0;
              return (
                <button
                  key={s}
                  disabled={!ok}
                  onClick={() => {
                    setSize(s);
                    setQty(1);
                    setMsg("");
                  }}
                  aria-pressed={size === s}
                  className={`min-w-14 rounded-xl border px-4 py-2 text-sm ${
                    size === s ? "border-ink bg-ink text-white" : "border-ink/20"
                  } ${ok ? "" : "cursor-not-allowed line-through opacity-35"}`}
                >
                  {s}
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex items-center gap-3">
            <p className="text-sm font-semibold">Quantity</p>
            <button
              className="btn-ghost !px-4 !py-1.5"
              onClick={() => setQty(Math.max(1, qty - 1))}
              aria-label="Less"
            >
              -
            </button>
            <span className="w-6 text-center">{qty}</span>
            <button
              className="btn-ghost !px-4 !py-1.5"
              onClick={() => setQty(Math.max(1, Math.min(cur, qty + 1)))}
              aria-label="More"
            >
              +
            </button>
          </div>
          <p className="mt-3 text-sm text-ink/60">
            {out ? "Out of stock" : size && cur < 5 ? `Only ${cur} left` : "In stock"}
          </p>

          <div className="mt-5 flex gap-3">
            <button className="btn flex-1" disabled={out} onClick={addNow}>
              Add to bag
            </button>
            <button
              className="btn-ghost"
              onClick={() => {
                if (addNow()) window.location.href = "/cart";
              }}
              disabled={out}
            >
              Buy now
            </button>
            <button
              className="btn-ghost !px-4"
              onClick={() => toggleWish(p.slug)}
              aria-label="Wishlist"
              aria-pressed={wish.includes(p.slug)}
            >
              <Heart size={18} fill={wish.includes(p.slug) ? "currentColor" : "none"} />
            </button>
          </div>
          {msg && (
            <p role="status" className="mt-3 text-sm">
              {msg}
            </p>
          )}

          {p.description && (
            <p className="mt-8 border-t border-ink/10 pt-6 text-sm leading-relaxed text-ink/80">
              {p.description}
            </p>
          )}
          <dl className="mt-6 space-y-4 text-sm">
            {p.material && (
              <div>
                <dt className="font-semibold">Material</dt>
                <dd className="text-ink/70">{p.material}</dd>
              </div>
            )}
            {p.care && (
              <div>
                <dt className="font-semibold">Care</dt>
                <dd className="text-ink/70">{p.care}</dd>
              </div>
            )}
            <div>
              <dt className="font-semibold">Delivery</dt>
              <dd className="text-ink/70">
                Shipped through an external courier. Tracking appears on your order page once dispatched.
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className="mt-12 rounded-3xl bg-white p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold">Ratings &amp; Reviews</h2>
            <p className="mt-1 text-xs text-ink/60">
              {reviews.length > 0
                ? `Average ${avgRating} / 5 from ${reviews.length} verified buyer(s)`
                : "Verified buyers can rate and review this product."}
            </p>
          </div>
        </div>

        {canReview ? (
          <form onSubmit={submitReview} className="mt-5 rounded-2xl border border-ink/10 bg-fog/50 p-4 text-sm">
            <p className="font-semibold">Write a Review</p>
            <div className="mt-2 flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setMyRating(n)}
                  aria-label={`Rate ${n} stars`}
                  className="p-0.5"
                >
                  <Star
                    className={`h-6 w-6 ${
                      n <= myRating ? "fill-amber-400 text-amber-400" : "text-ink/25"
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              className="field mt-3 min-h-20"
              placeholder="Share your experience with fit, fabric, and quality..."
              required
              value={myComment}
              onChange={(e) => setMyComment(e.target.value)}
            />
            <button className="btn mt-3 !py-2 text-xs" disabled={revBusy}>
              {revBusy ? "Submitting..." : "Submit Review"}
            </button>
            {revMsg && <p className="mt-2 text-xs text-ink/75">{revMsg}</p>}
          </form>
        ) : (
          <p className="mt-4 rounded-2xl bg-fog/60 px-4 py-3 text-xs text-ink/65">
            Only verified customers who purchased this product can write a review.
          </p>
        )}

        <div className="mt-6 space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="border-t border-ink/10 pt-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                    {r.rating} <Star className="h-3 w-3 fill-white" />
                  </span>
                  <span className="font-semibold">{r.author_name}</span>
                  {r.verified && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" /> Verified Buyer
                    </span>
                  )}
                </div>
                <span className="text-xs text-ink/45">
                  {new Date(r.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </div>
              <p className="mt-2 text-ink/80">{r.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
