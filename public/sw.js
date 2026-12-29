const CACHE_NAME = "madig-foods-v2";
const STATIC_ASSETS = [
  "/",
  "/shop",
  "/admin",
  "/manifest.json",
  "/images/madig-logo.jpg",
  "/images/products/jollof-pepper-mix-hot.jpg",
  "/images/products/jollof-pepper-mix-mild.jpg",
  "/images/products/chopped-pepper-mix.jpg",
  "/images/products/white-corn-pap.jpg",
  "/images/products/yellow-corn-pap.jpg",
  "/images/products/cassava-fufu-flour.jpg",
  "/images/products/dry-mango-flakes.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never cache API calls — always network-first for live stock accuracy
  if (url.pathname.startsWith("/api/") || url.origin !== self.location.origin) {
    return;
  }

  // Static images: cache-first, fallback to network
  if (url.pathname.startsWith("/images/")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            return res;
          })
      )
    );
    return;
  }

  // Pages & assets: network-first with cache fallback
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return res;
      })
      .catch(() => caches.match(request).then((r) => r || caches.match("/")))
  );
});
