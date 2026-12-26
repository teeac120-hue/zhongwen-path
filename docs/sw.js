// Lightweight Network-First Service Worker for PWA & Offline Study Support
const CACHE_NAME = 'zhongwen-path-v5';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './styles/main.css',
  './js/app.js',
  './js/lang/zhPack.js',
  './js/lang/registry.js',
  './js/core/contentAdapter.js',
  './js/core/textCompare.js',
  './js/engine/srs.js',
  './js/engine/storage.js',
  './js/engine/speech.js',
  './js/engine/toneAudio.js',
  './js/engine/pitchDetector.js',
  './js/data/pinyinData.js',
  './js/data/hanziRadicals.js',
  './js/data/curriculumDaily.js',
  './js/data/curriculumDaily2.js',
  './js/data/curriculumTravel.js',
  './js/data/curriculumTravel2.js',
  './js/data/curriculumBusiness.js',
  './js/data/curriculumBusiness2.js',
  './js/data/curriculumCasual.js',
  './js/data/curriculumCasual2.js',
  './js/data/curriculumIndex.js',
  './js/data/immersionData.js',
  './js/views/dashboardView.js',
  './js/views/pinyinView.js',
  './js/views/curriculumView.js',
  './js/views/immersionView.js',
  './js/views/srsView.js',
  './js/views/hanziView.js',
  './js/views/guideView.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
