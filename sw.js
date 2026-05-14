const CACHE_NAME = 'mynews-v1';
const ASSETS = ['./index.html', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(clients.claim());
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow('./index.html'));
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SCHEDULE_NOTIFICATION') {
    const { time, topics } = e.data;
    const now = new Date();
    const [h, m] = time.split(':').map(Number);
    let target = new Date(now);
    target.setHours(h, m, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
    const delay = target - now;
    setTimeout(() => {
      self.registration.showNotification('📰 マイニュース', {
        body: topics.join('・') + ' の最新ニュースをチェック！',
        icon: './manifest.json',
        badge: './manifest.json',
        tag: 'daily-news',
        renotify: true
      });
    }, delay);
    e.source && e.source.postMessage({ type: 'SCHEDULED', delay, targetTime: target.toISOString() });
  }
});
