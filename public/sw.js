/* Lingua Translate AI — Service Worker
 * Cache strategies:
 *   static assets  → cache-first (long-lived; busted by new SW version)
 *   API calls      → network-first with cache fallback (offline dictionary)
 *   navigation     → network-first, fall back to cached index.html
 */

const SW_VERSION = 'v1';
const STATIC_CACHE = `lingua-static-${SW_VERSION}`;
const API_CACHE = `lingua-api-${SW_VERSION}`;

const PRECACHE_URLS = [
  '/',
  '/manifest.json',
  '/logo.svg',
  '/icon-192.svg',
  '/icon-512.svg',
];

// ─── Install ──────────────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

// ─── Activate ─────────────────────────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== STATIC_CACHE && k !== API_CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// ─── Fetch ────────────────────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Supabase edge function / REST API — network-first, cache fallback
  if (
    url.hostname.includes('supabase.co') ||
    url.pathname.includes('/functions/v1/') ||
    url.pathname.includes('/rest/v1/')
  ) {
    event.respondWith(networkFirstWithCache(request, API_CACHE, 60 * 60 * 1000)); // 1h TTL
    return;
  }

  // Chrome extension or non-http — skip
  if (!url.protocol.startsWith('http')) return;

  // Navigation (HTML pages) — network-first, fall back to cached app shell
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const clone = res.clone();
          caches.open(STATIC_CACHE).then((c) => c.put(request, clone));
          return res;
        })
        .catch(() => caches.match('/').then((cached) => cached || fetch(request))),
    );
    return;
  }

  // Static assets (JS/CSS/images/fonts) — cache-first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        if (res.ok && url.origin === self.location.origin) {
          const clone = res.clone();
          caches.open(STATIC_CACHE).then((c) => c.put(request, clone));
        }
        return res;
      });
    }),
  );
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function networkFirstWithCache(request, cacheName, ttl) {
  try {
    const res = await fetch(request);
    if (res.ok) {
      const clone = res.clone();
      const cache = await caches.open(cacheName);
      // Store with a timestamp header so we can enforce TTL later
      const headers = new Headers(clone.headers);
      headers.set('sw-cached-at', Date.now().toString());
      const body = await clone.arrayBuffer();
      cache.put(request, new Response(body, { status: res.status, headers }));
    }
    return res;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    // Return a structured offline response for API calls
    return new Response(
      JSON.stringify({ error: 'offline', results: [], source: 'offline' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } },
    );
  }
}
