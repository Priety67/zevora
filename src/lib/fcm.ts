import { createSign } from "crypto";
import { firebaseConfig } from "@/config/firebase";
import { brand } from "@/config/brand";

const b64u = (s: string | Buffer) => Buffer.from(s).toString("base64url");

async function accessToken(): Promise<string> {
  const email = process.env.FIREBASE_CLIENT_EMAIL, raw = process.env.FIREBASE_PRIVATE_KEY;
  if (!email || !raw) throw new Error("FIREBASE_CLIENT_EMAIL or FIREBASE_PRIVATE_KEY is missing in the Netlify variables.");
  const key = raw.replace(/^"|"$/g, "").replace(/\\n/g, "\n"); const iat = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64u(JSON.stringify({ iss: email, scope: "https://www.googleapis.com/auth/firebase.messaging", aud: "https://oauth2.googleapis.com/token", iat, exp: iat + 3600 }));
  const sig = createSign("RSA-SHA256").update(`${head}.${claim}`).sign(key);
  const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claim}.${b64u(sig)}` }) });
  const j = (await res.json()) as { access_token?: string; error_description?: string };
  if (!j.access_token) throw new Error(`Google sign-in for the server failed: ${j.error_description ?? "check the private key"}`);
  return j.access_token;
}

// Sends a data-only web push to every token. Returns counts and tokens that are no longer valid.
export async function sendToTokens(tokens: string[], m: { title: string; body: string; link?: string }) {
  const at = await accessToken();
  const link = m.link ? (m.link.startsWith("/") ? brand.site + m.link : m.link) : brand.site + "/";
  const url = `https://fcm.googleapis.com/v1/projects/${firebaseConfig.projectId}/messages:send`;
  let sent = 0, failed = 0; const invalid: string[] = [];
  for (let i = 0; i < tokens.length; i += 20) {
    await Promise.all(tokens.slice(i, i + 20).map(async (token) => {
      const r = await fetch(url, { method: "POST", headers: { Authorization: `Bearer ${at}`, "Content-Type": "application/json" }, body: JSON.stringify({ message: { token, data: { title: m.title, body: m.body, link } } }) });
      if (r.ok) { sent++; return; }
      failed++; const txt = await r.text().catch(() => "");
      if (r.status === 404 || txt.includes("UNREGISTERED") || txt.includes("INVALID_ARGUMENT")) invalid.push(token);
    }));
  }
  return { sent, failed, invalid };
}
