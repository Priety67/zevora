"use client";
import { useEffect } from "react";
import { firebaseConfig } from "@/config/firebase";
// Shows notifications that arrive while the website is open (the service worker handles the closed case).
export default function PushListener() {
  useEffect(() => {
    if (!("Notification" in window) || Notification.permission !== "granted" || !("serviceWorker" in navigator)) return;
    let off: (() => void) | undefined;
    (async () => {
      try {
        const { initializeApp, getApps, getApp } = await import("firebase/app"); const { getMessaging, onMessage } = await import("firebase/messaging");
        const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
        off = onMessage(getMessaging(app), (p) => { const d = p.data ?? {}; navigator.serviceWorker.ready.then((r) => r.showNotification(d.title || "Zevora", { body: d.body || "", icon: "/icon-192.png", data: { link: d.link || "/" } })); });
      } catch { /* notifications not supported here */ }
    })();
    return () => { off?.(); };
  }, []);
  return null;
}
