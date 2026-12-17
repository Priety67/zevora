declare global { interface Window { grecaptcha?: { enterprise: { ready: (cb: () => void) => void; execute: (key: string, o: { action: string }) => Promise<string> } } } }
const site = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
let loading: Promise<void> | null = null;
function load(): Promise<void> {
  if (loading) return loading;
  loading = new Promise<void>((res, rej) => {
    if (window.grecaptcha?.enterprise) return res();
    const s = document.createElement("script"); s.src = `https://www.google.com/recaptcha/enterprise.js?render=${site}`; s.async = true;
    s.onload = () => res(); s.onerror = () => { loading = null; rej(new Error("Could not load the security check. Check your internet.")); };
    document.head.appendChild(s);
  });
  return loading;
}
// Returns "" when reCAPTCHA is not configured, so the site keeps working.
export async function recaptchaToken(action: string): Promise<string> {
  if (!site) return "";
  await load();
  return new Promise<string>((res, rej) => window.grecaptcha!.enterprise.ready(() => window.grecaptcha!.enterprise.execute(site, { action }).then(res, rej)));
}
