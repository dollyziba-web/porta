const CACHE_NAME = 'zee-eatery-v1.0.0';
const OFFLINE_URL = 'offline.html';

const APP_SHELL = [
  './',
  'index.html',
  'about.html',
  'services.html',
  'gallery.html',
  'contact.html',
  'menu.html',
  'cart.html',
  'checkout.html',
  'reservation.html',
  'track.html',
  'account.html',
  'auth.html',
  'offline.html',
  'manifest.json',
  'css/luxury-tokens.css',
  'css/base.css',
  'css/components.css',
  'css/animations.css',
  'css/pages.css',
  'css/app.css',
  'js/main.js',
  'js/app.js',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Zee PWA Service Worker] Pre-caching App Shell');
      return cache.addAll(APP_SHELL).catch((err) => {
        console.warn('[Zee PWA Service Worker] Partial cache failure on install:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[Zee PWA Service Worker] Removing old cache:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Exclude API requests, admin endpoints, and non-GET requests from service worker cache
  if (request.method !== 'GET' || url.pathname.startsWith('/api/') || url.pathname.includes('/admin')) {
    return;
  }

  // Navigation requests: Network-first, fallback to cache, then offline page
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // If valid response, clone into cache
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(async () => {
          const cachedResponse = await caches.match(request);
          if (cachedResponse) return cachedResponse;
          const offlinePage = await caches.match(OFFLINE_URL);
          return offlinePage || new Response('Offline', { status: 503, statusText: 'Offline' });
        })
    );
    return;
  }

  // Static assets (CSS, JS, Fonts, Images): Cache-first with network fallback
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Fetch in background to update cache for next time
        fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then((cache) => cache.put(request, networkResponse));
          }
        }).catch(() => {/* Ignore background update failures */});
        return cachedResponse;
      }

      return fetch(request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return networkResponse;
      }).catch(async () => {
        // Fallback for failed image requests
        if (request.destination === 'image') {
          return caches.match('assets/icons/icon-192.png');
        }
        return new Response('', { status: 408, statusText: 'Request timed out' });
      });
    })
  );
});
