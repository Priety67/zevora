import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = (searchParams.get("slug") ?? "").trim();
  const name = (searchParams.get("name") ?? "").trim();
  if (!slug) return NextResponse.json({ reviews: [], ordersCount: 0, canReview: false });

  try {
    const sb = supabaseServer();
    const [{ data: reviews }, { data: proof }] = await Promise.all([
      sb
        .from("product_reviews")
        .select("id,author_name,rating,comment,verified,created_at")
        .eq("product_slug", slug)
        .order("created_at", { ascending: false }),
      name ? sb.rpc("product_social_proof", { p_name: name }) : Promise.resolve({ data: null }),
    ]);

    const list = reviews ?? [];
    const avg = list.length
      ? Math.round((list.reduce((s, r) => s + Number(r.rating), 0) / list.length) * 10) / 10
      : 0;

    return NextResponse.json({
      reviews: list,
      avgRating: avg,
      reviewCount: list.length,
      ordersCount: Number((proof as { orders_count?: number } | null)?.orders_count ?? 0),
      canReview: Boolean((proof as { can_review?: boolean } | null)?.can_review),
    });
  } catch {
    return NextResponse.json({ reviews: [], avgRating: 0, reviewCount: 0, ordersCount: 0, canReview: false });
  }
}

export async function POST(req: Request) {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please log in to write a review." }, { status: 401 });

  let body: { slug?: string; name?: string; rating?: number; comment?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const slug = (body.slug ?? "").trim();
  const name = (body.name ?? "").trim();
  const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));
  const comment = (body.comment ?? "").trim();
  if (!slug || !comment || comment.length < 4) {
    return NextResponse.json({ error: "Please write a short review (at least 4 characters)." }, { status: 400 });
  }

  const { data: proof } = await sb.rpc("product_social_proof", { p_name: name });
  if (!(proof as { can_review?: boolean } | null)?.can_review) {
    return NextResponse.json({ error: "Only verified buyers of this product can write a review." }, { status: 403 });
  }

  const { data: prof } = await sb.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
  const authorName = prof?.full_name?.trim() || user.email?.split("@")[0] || "Verified Buyer";

  const { data, error } = await sb
    .from("product_reviews")
    .insert({
      product_slug: slug,
      user_id: user.id,
      author_name: authorName,
      rating,
      comment,
      verified: true,
    })
    .select("id,author_name,rating,comment,verified,created_at")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message.includes("product_reviews") ? "Run supabase/11_product_reviews.sql in Supabase SQL Editor first." : error.message },
      { status: 500 }
    );
  }
  return NextResponse.json({ review: data });
}
