self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

<<<<<<< HEAD
// Only cache static same-origin assets; never intercept Supabase or /api requests
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

=======
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
<<<<<<< HEAD

self.addEventListener('push', (event) => {
  if (!event.data) return;
  try {
    const data = event.data.json();
    event.waitUntil(
      self.registration.showNotification(data.title || 'Dingdong', {
        body: data.body || 'New message',
        icon: '/icon-192.png',
        badge: '/icon-192.png',
      })
    );
  } catch {
    // Ignore malformed push payload
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      if (clients.length > 0) {
        return clients[0].focus();
      }
      return self.clients.openWindow('/');
    })
  );
});
=======
>>>>>>> 61b2972b448ac5a9c065bd4be3a30a90d050db59
