"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export type FormBanner = { id?: string; title: string; subtitle: string; cta_text: string; link: string; image_url: string; mobile_image_url: string; active: boolean; sort: number };
const dims = (f: File) => new Promise<{ w: number; h: number }>((res) => { const u = URL.createObjectURL(f); const im = new Image(); im.onload = () => { res({ w: im.width, h: im.height }); URL.revokeObjectURL(u); }; im.onerror = () => res({ w: 0, h: 0 }); im.src = u; });
const L = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="block text-sm"><span className="mb-1 block font-medium">{t}</span>{children}</label>;

export default function BannerForm({ initial }: { initial: FormBanner }) {
  const router = useRouter(); const [b, setB] = useState<FormBanner>(initial); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const set = (x: Partial<FormBanner>) => setB((o) => ({ ...o, ...x }));

  async function upload(file: File | undefined, kind: "desktop" | "mobile") {
    if (!file) return; setMsg("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setMsg("Only JPG, PNG or WebP images are allowed.");
    if (file.size > 2 * 1024 * 1024) return setMsg("Image is over 2 MB. Compress it first.");
    const { w, h } = await dims(file); const ratio = h ? w / h : 0;
    const warn = kind === "desktop" ? (ratio < 2.2 || ratio > 3.3 ? `Desktop image is ${w}x${h}. Best size is 1920x700, so edges may be cropped.` : "")
                                    : (ratio < 0.65 || ratio > 0.95 ? `Mobile image is ${w}x${h}. Best size is 1080x1350, so edges may be cropped.` : "");
    setBusy(true); const sb = supabaseBrowser();
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `${kind}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await sb.storage.from("banners").upload(path, file, { cacheControl: "31536000", contentType: file.type });
    setBusy(false);
    if (error) return setMsg(error.message);
    const url = sb.storage.from("banners").getPublicUrl(path).data.publicUrl;
    set(kind === "desktop" ? { image_url: url } : { mobile_image_url: url }); if (warn) setMsg(warn);
  }

  async function save() {
    setMsg("");
    if (!b.image_url) return setMsg("Upload the desktop image first.");
    if (b.link && !(b.link.startsWith("/") || b.link.startsWith("https://"))) return setMsg("Link must start with / (inside the site) or https://");
    setBusy(true);
    try {
      const { id, ...rest } = b; const sb = supabaseBrowser();
      const row = { ...rest, mobile_image_url: b.mobile_image_url || null, link: b.link || null };
      const res = id ? await sb.from("banners").update(row).eq("id", id) : await sb.from("banners").insert(row);
      if (res.error) return setMsg(res.error.message);
      router.push("/admin/banners"); router.refresh();
    } catch { setMsg("Could not reach the server. Check your internet and try again."); } finally { setBusy(false); }
  }

  const Pick = ({ kind, url, hint }: { kind: "desktop" | "mobile"; url: string; hint: string }) => (
    <div className="rounded-3xl bg-white p-6">
      <p className="font-semibold">{kind === "desktop" ? "Desktop image" : "Mobile image (optional)"}</p>
      <p className="text-xs text-ink/60">{hint} Keep text away from the edges. JPG, PNG or WebP, up to 2 MB.</p>
      <input className="mt-3 text-sm" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { upload(e.target.files?.[0], kind); e.target.value = ""; }} />
      {url && (<div className="mt-4"><div className={`overflow-hidden rounded-xl bg-fog ${kind === "desktop" ? "aspect-[96/35] max-w-lg" : "aspect-[4/5] w-40"}`}><img src={url} alt="" className="h-full w-full object-cover" /></div>
        {kind === "mobile" && <button type="button" className="mt-2 text-xs underline" onClick={() => set({ mobile_image_url: "" })}>Remove mobile image</button>}</div>)}
    </div>
  );

  return (
    <section className="max-w-3xl">
      <h1 className="font-display text-3xl font-bold">{b.id ? "Edit banner" : "Add banner"}</h1>
      <div className="mt-6 grid gap-4 rounded-3xl bg-white p-6 md:grid-cols-2">
        <L t="Title"><input className="field" value={b.title} onChange={(e) => set({ title: e.target.value })} /></L>
        <L t="Small line under the title"><input className="field" value={b.subtitle} onChange={(e) => set({ subtitle: e.target.value })} /></L>
        <L t="Button text"><input className="field" value={b.cta_text} onChange={(e) => set({ cta_text: e.target.value })} /></L>
        <L t="Button link (for example /collections/winter)"><input className="field" value={b.link} onChange={(e) => set({ link: e.target.value })} /></L>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={b.active} onChange={(e) => set({ active: e.target.checked })} />Show on website</label>
      </div>
      <div className="mt-4 space-y-4">
        <Pick kind="desktop" url={b.image_url} hint="Recommended size: 1920 x 700 pixels (wide)." />
        <Pick kind="mobile" url={b.mobile_image_url} hint="Recommended size: 1080 x 1350 pixels (tall). If you skip it, the desktop image is used." />
      </div>
      {msg && <p role="alert" className="mt-4 text-sm text-red-700">{msg}</p>}
      <button className="btn mt-6" onClick={save} disabled={busy}>{busy ? "Please wait" : "Save banner"}</button>
    </section>
  );
}
