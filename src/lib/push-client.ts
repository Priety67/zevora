import { firebaseConfig } from "@/config/firebase";
import { supabaseBrowser } from "@/lib/supabase/client";

export async function enablePush(): Promise<{ ok: boolean; message: string }> {
  if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) return { ok: false, message: "This browser does not support notifications." };
  const vapid = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
  if (!vapid) return { ok: false, message: "Notifications are not configured yet (VAPID key missing)." };
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return { ok: false, message: perm === "denied" ? "Notifications are blocked. Allow them in your browser's site settings." : "Permission was not given." };
  const reg = await navigator.serviceWorker.register("/firebase-messaging-sw.js"); await navigator.serviceWorker.ready;
  const { initializeApp, getApps, getApp } = await import("firebase/app"); const { getMessaging, getToken } = await import("firebase/messaging");
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const token = await getToken(getMessaging(app), { vapidKey: vapid, serviceWorkerRegistration: reg });
  if (!token) return { ok: false, message: "Could not get a device token. Try again." };
  const sb = supabaseBrowser(); const { data: { user } } = await sb.auth.getUser();
  const { error } = await sb.from("push_tokens").insert({ token, user_id: user?.id ?? null });
  if (error && error.code !== "23505") return { ok: false, message: error.message };
  return { ok: true, message: "Notifications are on for this device." };
}
