const CACHE_NAME = 'samsunwebtasarim-v27';
const ASSETS = [
  './index.html',
  './admin/login.html',
  './admin/index.html',
  './admin/admin.css',
  './admin/admin.js',
  './style.css',
  './script.js',
  './manifest.json',
  './config.js',
  './assets/images/hero_bg.png'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS);
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.location.origin)) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        let requestUrl = event.request.url.split('?')[0];
        const lastPart = requestUrl.split('/').pop();
        if (lastPart && !lastPart.includes('.')) {
          const fallbackUrl = requestUrl.endsWith('/') ? requestUrl + 'index.html' : requestUrl + '.html';
          return caches.match(fallbackUrl).then(res => {
            return res || caches.match(event.request);
          });
        }
        return caches.match(event.request);
      })
  );
});
