/* Service Worker — American & Irish Songbag PWA
 * Strategy: Cache-first strictly for local app shell files + pinned abcjs CDN script ONLY.
 * Never caches third-party song sites (thesession.org, chordie.com, bluegrass.com, PDFs, etc.)
 * or Google Tag Manager / Google Analytics (googletagmanager.com, google-analytics.com).
 */
'use strict';

const CACHE_NAME = 'songbag-shell-v5';
const ABCJS_CDN_URL = 'https://cdn.jsdelivr.net/npm/abcjs@6.4.4/dist/abcjs-basic-min.js';

const APP_SHELL_FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './starter-songs.json',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

function getAllowedShellUrls() {
  const scope = self.registration.scope;
  return new Set(
    APP_SHELL_FILES.map(function resolveAsset(path) {
      return new URL(path, scope).pathname;
    })
  );
}

self.addEventListener('install', function onInstall(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function preCache(cache) {
      return cache.addAll(APP_SHELL_FILES).then(function preCacheAbcjs() {
        return fetch(new Request(ABCJS_CDN_URL, { mode: 'cors' }))
          .then(function onAbcjsResp(resp) {
            if (resp && resp.ok) {
              return cache.put(ABCJS_CDN_URL, resp);
            }
          })
          .catch(function ignoreOfflineAbcjs() {
            // Allow install to succeed offline; abcjs will be cached on next online fetch
          });
      });
    }).then(function skip() {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function onActivate(event) {
  event.waitUntil(
    caches.keys().then(function cleanupOldCaches(keys) {
      return Promise.all(
        keys
          .filter(function isOld(key) {
            return key !== CACHE_NAME;
          })
          .map(function deleteOld(key) {
            return caches.delete(key);
          })
      );
    }).then(function claimClients() {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function onFetch(event) {
  const request = event.request;

  // Only handle GET requests
  if (request.method !== 'GET') return;

  const requestUrl = new URL(request.url);

  // Cache-first for the exact pinned abcjs CDN script so SVG sheet music renders offline
  if (requestUrl.href === ABCJS_CDN_URL) {
    event.respondWith(
      caches.open(CACHE_NAME).then(function matchAbcjs(cache) {
        return cache.match(ABCJS_CDN_URL).then(function onMatch(cached) {
          if (cached) return cached;
          return fetch(request).then(function onNetwork(networkResponse) {
            if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
              cache.put(ABCJS_CDN_URL, networkResponse.clone());
            }
            return networkResponse;
          });
        });
      })
    );
    return;
  }

  // STRICTLY ignore all other third-party origins (song sites, PDFs, GTM, GA4, etc.)
  if (requestUrl.origin !== self.location.origin) {
    return;
  }

  const allowedPaths = getAllowedShellUrls();
  const scopeUrl = new URL(self.registration.scope);
  const indexUrl = new URL('./index.html', scopeUrl).href;

  // Handle navigation requests to app root or index.html (including ?add=1&... or Web Share Target queries)
  if (request.mode === 'navigate' && allowedPaths.has(requestUrl.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(function matchNav(cache) {
        return cache.match(indexUrl).then(function onMatch(cached) {
          if (cached) return cached;
          return fetch(request);
        });
      })
    );
    return;
  }

  // Only cache-first for explicitly allowlisted app shell files
  if (!allowedPaths.has(requestUrl.pathname)) {
    return;
  }

  // Strip query string when looking up static app shell assets
  const cleanAssetUrl = requestUrl.origin + requestUrl.pathname;

  event.respondWith(
    caches.open(CACHE_NAME).then(function matchShell(cache) {
      return cache.match(cleanAssetUrl).then(function onMatch(cached) {
        if (cached) return cached;
        return fetch(request).then(function onNetwork(networkResponse) {
          if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
            cache.put(cleanAssetUrl, networkResponse.clone());
          }
          return networkResponse;
        });
      });
    })
  );
});
