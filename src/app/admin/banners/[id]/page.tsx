import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import BannerForm, { FormBanner } from "@/components/admin/BannerForm";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: { id: string } }) {
  const sb = supabaseServer();
  if (params.id === "new") {
    const { data } = await sb.from("banners").select("sort").order("sort", { ascending: false }).limit(1);
    const next = data && data.length ? Number(data[0].sort) + 1 : 0;
    return <BannerForm initial={{ title: "", subtitle: "", cta_text: "Shop now", link: "", image_url: "", mobile_image_url: "", active: true, sort: next }} />;
  }
  const { data } = await sb.from("banners").select("*").eq("id", params.id).maybeSingle();
  if (!data) notFound();
  const init: FormBanner = { id: data.id, title: data.title ?? "", subtitle: data.subtitle ?? "", cta_text: data.cta_text ?? "", link: data.link ?? "", image_url: data.image_url ?? "", mobile_image_url: data.mobile_image_url ?? "", active: data.active, sort: data.sort ?? 0 };
  return <BannerForm initial={init} />;
}
