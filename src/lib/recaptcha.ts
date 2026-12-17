import { firebaseConfig } from "@/config/firebase";

// Server-side check of a Google reCAPTCHA (Fraud Defense) token. Never trust the browser alone.
export async function verifyRecaptcha(token: string | undefined, action: string, ip?: string, ua?: string): Promise<{ ok: boolean; reason?: string }> {
  const site = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY, apiKey = process.env.RECAPTCHA_API_KEY;
  if (!site || !apiKey) return { ok: true }; // not set up yet, so do not block anyone
  if (!token) return { ok: false, reason: "Security check missing. Reload the page and try again." };
  const project = process.env.RECAPTCHA_PROJECT_ID || firebaseConfig.projectId;
  try {
    const r = await fetch(`https://recaptchaenterprise.googleapis.com/v1/projects/${project}/assessments?key=${apiKey}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: { token, siteKey: site, expectedAction: action, userIpAddress: ip, userAgent: ua } }),
    });
    if (!r.ok) {
      console.error("reCAPTCHA API error", r.status, (await r.text().catch(() => "")).slice(0, 300));
      if (r.status === 429 || r.status >= 500) return { ok: true }; // Google busy or monthly free limit reached: do not lock customers out
      return { ok: false, reason: `Security check is not set up correctly (code ${r.status}).` };
    }
    const j = (await r.json()) as { tokenProperties?: { valid?: boolean; action?: string; invalidReason?: string }; riskAnalysis?: { score?: number } };
    if (!j.tokenProperties?.valid) return { ok: false, reason: "Security check expired or invalid. Please try again." };
    if (j.tokenProperties.action !== action) return { ok: false, reason: "Security check failed. Please try again." };
    const min = Number(process.env.RECAPTCHA_MIN_SCORE ?? 0.5);
    if ((j.riskAnalysis?.score ?? 0) < min) return { ok: false, reason: "We could not verify you are human. Please try again later." };
    return { ok: true };
  } catch (e) { console.error("reCAPTCHA request failed", e); return { ok: true }; }
}

export const clientIp = (req: Request) => req.headers.get("x-nf-client-connection-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
