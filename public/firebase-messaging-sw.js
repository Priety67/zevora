// Receives push messages while the website is closed. Filename must stay as is (Firebase looks for it).
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");
firebase.initializeApp({
  apiKey: "AIzaSyDivgVO9LmRTd2qr9nsQTqyHOVV5aub7Fk",
  authDomain: "zevoraclothes-83cca.firebaseapp.com",
  projectId: "zevoraclothes-83cca",
  storageBucket: "zevoraclothes-83cca.firebasestorage.app",
  messagingSenderId: "611496229462",
  appId: "1:611496229462:web:a9c01c558200eb8b44d9f7",
});
const messaging = firebase.messaging();
// Messages are data-only, so we show exactly one notification ourselves.
messaging.onBackgroundMessage((payload) => {
  const d = payload.data || {};
  self.registration.showNotification(d.title || "Zevora", { body: d.body || "", icon: "/icon-192.png", badge: "/icon-192.png", data: { link: d.link || "/" } });
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.link) || "/";
  event.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) { if (c.url === url && "focus" in c) return c.focus(); }
    return clients.openWindow(url);
  }));
});
