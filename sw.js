const CACHE_NAME = "nokonotes-v1.0.0";
const APP_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./i18n.js",
  "./brand.js",
  "./themes.js",
  "./entitlements.js",
  "./budget-lock.js",
  "./dialogs.js",
  "./reminders.js",
  "./shopping-smart.js",
  "./budget.js",
  "./storage.js",
  "./reorder.js",
  "./splash-audio.js",
  "./app.js",
  "./manifest.json",
  "./assets/apple-touch-icon.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/brand/cervocraft-monogram-ink-gold.webp",
  "./assets/brand/cervocraft-monogram-ink.webp",
  "./assets/brand/cervocraft-seal-terracotta.webp",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// İnternet varsa en güncel sürümü getirir, internet yoksa önbellekten çevrimdışı açar
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((hit) => hit || caches.match("./index.html")))
  );
});
