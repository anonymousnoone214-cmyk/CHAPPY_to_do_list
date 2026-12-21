importScripts("https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js");
firebase.initializeApp({
  apiKey: "AIzaSyCwcNeeHOiqPbPmTNLAeZ2M2jS0MKHNGVs",
  authDomain: "chappy-d9811.firebaseapp.com",
  projectId: "chappy-d9811",
  storageBucket: "chappy-d9811.firebasestorage.app",
  messagingSenderId: "71555760040",
  appId: "1:71555760040:web:adaf772c3df14baa0aa79d"
});
const messaging = firebase.messaging();
messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || "New CHAPPY message";
  const options = {
    body: payload.notification?.body || "You have a new message.",
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    data: payload.data || { url: "./" }
  };
  self.registration.showNotification(title, options);
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = event.notification.data?.url || "./";
  event.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list => {
    for (const client of list) if ("focus" in client) { client.navigate(url); return client.focus(); }
    return clients.openWindow(url);
  }));
});