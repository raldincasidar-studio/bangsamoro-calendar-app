// Bangsamoro Ramadhan Calendar Map 2026 - Service Worker
// Provides offline caching for PWA functionality

const CACHE_NAME = 'bangsamoro-ramadhan-v1';
const TILE_CACHE_NAME = 'map-tiles-v1';
const STATIC_CACHE_NAME = 'static-assets-v1';

// Assets to cache immediately on install
const PRECACHE_URLS = [
  '/',
  '/index.html',
  'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
];

// Install - precache core assets
self.addEventListener('install', (event) => {
  console.log('[SW] Installing Bangsamoro Ramadhan SW...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS.map(url => {
        return new Request(url, { mode: 'no-cors' });
      })).catch((err) => {
        console.warn('[SW] Precache failed for some urls:', err);
      });
    }).then(() => {
      console.log('[SW] Precache complete');
      return self.skipWaiting();
    })
  );
});

// Activate - clean old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME && name !== TILE_CACHE_NAME && name !== STATIC_CACHE_NAME)
          .map((name) => {
            console.log('[SW] Deleting old cache:', name);
            return caches.delete(name);
          })
      );
    }).then(() => {
      console.log('[SW] Activated');
      return self.clients.claim();
    })
  );
});

// Fetch - smart caching strategy
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Map tiles: Cache first, then network, with long TTL
  if (
    url.hostname.includes('tile.openstreetmap.org') ||
    url.hostname.includes('unpkg.com') ||
    url.hostname.includes('cdnjs.cloudflare.com')
  ) {
    event.respondWith(
      caches.open(TILE_CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            // Return cached tile immediately
            return cachedResponse;
          }
          // Fetch new tile and cache it
          return fetch(event.request.clone()).then((response) => {
            if (response && response.status === 200) {
              cache.put(event.request, response.clone());
            }
            return response;
          }).catch(() => {
            // Return a blank response for map tiles when offline
            return new Response('', { status: 404 });
          });
        });
      })
    );
    return;
  }

  // Google Fonts: Stale-while-revalidate
  if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    event.respondWith(
      caches.open(STATIC_CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((cachedResponse) => {
          const fetchPromise = fetch(event.request).then((response) => {
            if (response && response.status === 200) {
              cache.put(event.request, response.clone());
            }
            return response;
          }).catch(() => cachedResponse);
          return cachedResponse || fetchPromise;
        });
      })
    );
    return;
  }

  // App shell: Network first, then cache
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      }).catch(() => {
        return caches.match(event.request).then((cachedResponse) => {
          return cachedResponse || caches.match('/index.html');
        });
      })
    );
    return;
  }

  // Default: network only
  event.respondWith(fetch(event.request).catch(() => new Response('Offline', { status: 503 })));
});

// Background sync for prayer time updates (future feature)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-prayer-times') {
    console.log('[SW] Background sync: prayer times');
  }
});

// Push notification support (future feature)
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json();
    self.registration.showNotification(data.title || 'Ramadhan Reminder', {
      body: data.body || 'Time for prayer',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      tag: 'ramadhan-prayer',
      requireInteraction: false,
    });
  }
});
