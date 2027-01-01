// Service Worker for Cyber Arcade
// Provides offline support, caching, and background sync

const CACHE_NAME = "cyber-arcade-v1";
const STATIC_CACHE = "cyber-arcade-static-v1";
const DYNAMIC_CACHE = "cyber-arcade-dynamic-v1";
const OFFLINE_URL = "/offline.html";

// Assets to cache on install
const STATIC_ASSETS = [
  "/",
  "/manifest.json",
  "/offline.html",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
];

// Cache strategies
const CACHE_STRATEGIES = {
  // Cache first, then network
  cacheFirst: async (request) => {
    const cache = await caches.open(STATIC_CACHE);
    const cachedResponse = await cache.match(request);
    if (cachedResponse) return cachedResponse;

    try {
      const networkResponse = await fetch(request);
      if (networkResponse.ok) {
        cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    } catch {
      return caches.match(OFFLINE_URL);
    }
  },

  // Network first, then cache
  networkFirst: async (request) => {
    const cache = await caches.open(DYNAMIC_CACHE);
    try {
      const networkResponse = await fetch(request);
      if (networkResponse.ok) {
        cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    } catch {
      const cachedResponse = await cache.match(request);
      return cachedResponse || caches.match(OFFLINE_URL);
    }
  },

  // Stale while revalidate
  staleWhileRevalidate: async (request) => {
    const cache = await caches.open(DYNAMIC_CACHE);
    const cachedResponse = await cache.match(request);

    const fetchPromise = fetch(request).then((networkResponse) => {
      if (networkResponse.ok) {
        cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    }).catch(() => cachedResponse);

    return cachedResponse || fetchPromise;
  },
};

// Install event - cache static assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      await cache.addAll(STATIC_ASSETS);
      await self.skipWaiting();
    })()
  );
});

// Activate event - clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((name) => name !== STATIC_CACHE && name !== DYNAMIC_CACHE)
          .map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

// Fetch event - handle requests with appropriate strategy
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== "GET") return;

  // Skip chrome-extension and other non-http(s) schemes
  if (!url.protocol.startsWith("http")) return;

  // Skip cross-origin requests (except for known CDNs)
  if (url.origin !== location.origin && !isAllowedCrossOrigin(url)) return;

  // Determine caching strategy based on request type
  const strategy = getStrategy(request, url);
  event.respondWith(strategy(request));
});

// Check if cross-origin request is allowed
function isAllowedCrossOrigin(url: URL): boolean {
  const allowedDomains = [
    "cdn.jsdelivr.net", // For libraries like Chart.js, Mermaid, Grid.js
    "fonts.googleapis.com",
    "fonts.gstatic.com",
  ];
  return allowedDomains.some((domain) => url.hostname === domain);
}

// Determine caching strategy for request
function getStrategy(request: Request, url: URL): (request: Request) => Promise<Response> {
  // API routes - network first
  if (url.pathname.startsWith("/api/")) {
    return CACHE_STRATEGIES.networkFirst;
  }

  // Static assets (JS, CSS, images) - cache first
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.match(/\.(js|css|png|jpg|jpeg|gif|svg|woff|woff2|ttf|eot|ico)$/)
  ) {
    return CACHE_STRATEGIES.cacheFirst;
  }

  // HTML pages - stale while revalidate
  if (url.pathname === "/" || url.pathname.endsWith(".html")) {
    return CACHE_STRATEGIES.staleWhileRevalidate;
  }

  // Default - network first
  return CACHE_STRATEGIES.networkFirst;
}

// Background sync for offline actions
self.addEventListener("sync", (event) => {
  if (event.tag === "sync-runs") {
    event.waitUntil(syncRuns());
  }
  if (event.tag === "sync-certificates") {
    event.waitUntil(syncCertificates());
  }
});

// Sync pending runs when online
async function syncRuns() {
  const cache = await caches.open(DYNAMIC_CACHE);
  const requests = await cache.keys();

  for (const request of requests) {
    if (request.url.includes("/api/runs") && request.method === "POST") {
      try {
        const response = await fetch(request);
        if (response.ok) {
          await cache.delete(request);
        }
      } catch {
        // Keep in cache for next sync
      }
    }
  }
}

// Sync pending certificates when online
async function syncCertificates() {
  const cache = await caches.open(DYNAMIC_CACHE);
  const requests = await cache.keys();

  for (const request of requests) {
    if (request.url.includes("/api/certificates") && request.method === "POST") {
      try {
        const response = await fetch(request);
        if (response.ok) {
          await cache.delete(request);
        }
      } catch {
        // Keep in cache for next sync
      }
    }
  }
}

// Push notifications (for future use)
self.addEventListener("push", (event) => {
  if (!event.data) return;

  const data = event.data.json();
  const options = {
    body: data.body || "New notification from Cyber Arcade",
    icon: "/icons/icon-192x192.png",
    badge: "/icons/badge-72x72.png",
    vibrate: [100, 50, 100],
    data: data.data || {},
    actions: data.actions || [],
    requireInteraction: true,
  };

  event.waitUntil(
    self.registration.showNotification(data.title || "Cyber Arcade", options)
  );
});

// Notification click handler
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  if (event.action) {
    // Handle action buttons
    clients.openWindow(`/action/${event.action}`);
  } else {
    // Default click - open app
    event.waitUntil(
      clients.matchAll({ type: "window" }).then((clientList) => {
        for (const client of clientList) {
          if (client.url === "/" && "focus" in client) {
            return client.focus();
          }
        }
        return clients.openWindow("/");
      })
    );
  }
});

// Message handler for communication with main thread
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }

  if (event.data?.type === "CACHE_URLS") {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(DYNAMIC_CACHE);
        await cache.addAll(event.data.urls);
      })()
    );
  }

  if (event.data?.type === "CLEAR_CACHE") {
    event.waitUntil(
      (async () => {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map((name) => caches.delete(name)));
      })()
    );
  }
});

// Periodic background sync (if supported)
self.addEventListener("periodicsync", (event) => {
  if (event.tag === "check-updates") {
    event.waitUntil(checkForUpdates());
  }
});

async function checkForUpdates() {
  try {
    const response = await fetch("/api/version");
    if (response.ok) {
      const data = await response.json();
      // Notify clients of update
      const clients = await self.clients.matchAll();
      clients.forEach((client) => {
        client.postMessage({ type: "UPDATE_AVAILABLE", version: data.version });
      });
    }
  } catch {
    // Ignore errors
  }
}

export {};