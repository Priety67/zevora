import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

// Keeps the login session fresh on every request & routes checkout subdomain.
export async function middleware(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  if (host.startsWith("checkout.") && req.nextUrl.pathname === "/") {
    const rewriteUrl = req.nextUrl.clone();
    rewriteUrl.pathname = "/checkout";
    return NextResponse.rewrite(rewriteUrl);
  }
  if (host.startsWith("update.") && !req.nextUrl.pathname.startsWith("/api/")) {
    const rewriteUrl = req.nextUrl.clone();
    rewriteUrl.pathname = "/download";
    return NextResponse.rewrite(rewriteUrl);
  }

  let res = NextResponse.next({ request: req });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return res;
  const sb = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  await sb.auth.getUser();
  return res;
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)"] };
