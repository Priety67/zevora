import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    versionCode: 2,
    versionName: "1.0.1",
    updateUrl: "https://update.zevoraclothes.shop",
    notes: "A new version of the Zevora app is available. Tap Update to install over your existing app without losing your login.",
  });
}
