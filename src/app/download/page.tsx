import Link from "next/link";
import { Download, ShieldCheck, Smartphone } from "lucide-react";

export const metadata = { title: "Download Zevora App" };

const APK_URL = "https://github.com/Priety67/zevora/releases/latest/download/Zevora-App.apk";

export default function DownloadAppPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.jpg"
          alt="Zevora App"
          className="mx-auto h-24 w-24 rounded-3xl object-cover shadow-md"
        />
        <h1 className="mt-5 font-display text-3xl font-bold">Zevora Android App</h1>
        <p className="mt-2 text-sm text-ink/70">
          Fast shopping, instant UPI &amp; card checkout, and live order updates. Installs directly over any previous version without losing your login.
        </p>

        <div className="mt-6 rounded-2xl bg-fog/70 p-4 text-left text-xs text-ink/75">
          <p className="flex items-center gap-2 font-semibold text-ink">
            <Smartphone className="h-4 w-4" /> How to install / update:
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Tap <b>Download Zevora APK</b> below.</li>
            <li>Open the downloaded <code>Zevora-App.apk</code> file.</li>
            <li>Tap <b>Install</b> or <b>Update</b> (do not uninstall your old app).</li>
          </ol>
        </div>

        <a
          href={APK_URL}
          className="btn mt-6 w-full gap-2"
        >
          <Download className="h-4 w-4" /> Download Zevora APK (v1.0.4)
        </a>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-ink/55">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>Signed Release Build &middot; Safe &amp; Verified</span>
        </p>

        <div className="mt-6 border-t border-ink/10 pt-5">
          <a href="https://zevoraclothes.shop" className="text-xs font-medium underline">
            Open Zevora Website (zevoraclothes.shop)
          </a>
        </div>
      </div>
    </section>
  );
}
