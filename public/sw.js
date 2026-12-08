// Push: The Magicians Ambient Card Duel — Offline Service Worker (v2)
// Uses relative paths so it works both at root and under GitHub Pages subfolders.

const CACHE_NAME = 'push-pwa-v2';
const FONT_CACHE_NAME = 'push-pwa-fonts-v2';

// Populated automatically with all built assets during `vite build`.
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          CORE_ASSETS.map((asset) =>
            cache.add(new Request(asset, { cache: 'reload' })).catch(() => undefined)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME && key !== FONT_CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

/**
 * Safari throws a navigation error if a Service Worker returns a Response whose
 * `redirected` flag is true (common on GitHub Pages subpath trailing-slash redirects).
 * Reconstruct a clean Response when needed.
 */
async function cleanResponse(response) {
  if (!response.redirected) return response;
  const body = await response.clone().arrayBuffer();
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Cache Google Fonts stylesheets and font files for crisp offline typography
  if (
    url.origin === 'https://fonts.googleapis.com' ||
    url.origin === 'https://fonts.gstatic.com'
  ) {
    event.respondWith(
      caches.open(FONT_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response && (response.ok || response.type === 'opaque')) {
            cache.put(request, response.clone());
          }
          return response;
        } catch {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // Only handle same-origin requests within this app
  if (url.origin !== self.location.origin) return;

  // Navigation requests (HTML): network-first with safe redirect handling and offline fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-cache' })
        .then(async (response) => {
          const safe = await cleanResponse(response);
          if (safe.ok) {
            const copy = safe.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return safe;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const fallback =
            (await cache.match('./index.html')) ||
            (await cache.match('./')) ||
            (await cache.match(request));
          return fallback || Response.error();
        })
    );
    return;
  }

  // Static assets (JS, CSS, images, icons, manifest):
  // Never cache HTML 404 responses for non-HTML requests so broken deploys cannot poison the cache.
  const expectsNonHtml = /\.(js|mjs|css|png|jpg|jpeg|webp|svg|woff2?|json)$/i.test(url.pathname);

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);
      const networkFetch = fetch(request)
        .then(async (response) => {
          const contentType = response.headers.get('content-type') || '';
          const isUnexpectedHtml = expectsNonHtml && contentType.includes('text/html');
          if (response && response.ok && response.type === 'basic' && !isUnexpectedHtml) {
            const safe = await cleanResponse(response);
            cache.put(request, safe.clone());
            return safe;
          }
          return response;
        })
        .catch(() => undefined);

      if (cached) {
        event.waitUntil(networkFetch);
        return cached;
      }

      const networkResponse = await networkFetch;
      if (networkResponse) return networkResponse;

      return Response.error();
    })
  );
});
