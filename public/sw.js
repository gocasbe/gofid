// Service Worker GOFID: offline shell + notifications push.
const CACHE_NAME = 'gofid-static-v2';
const OFFLINE_URL = '/offline.html';
const PRECACHE_URLS = [
  OFFLINE_URL,
  '/manifest.json',
  '/images/logoMaduka.png',
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        return cache.addAll(PRECACHE_URLS);
      })
      .then(function() {
        return self.skipWaiting();
      })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys()
      .then(function(cacheNames) {
        return Promise.all(
          cacheNames
            .filter(function(cacheName) {
              return cacheName !== CACHE_NAME;
            })
            .map(function(cacheName) {
              return caches.delete(cacheName);
            })
        );
      })
      .then(function() {
        return self.clients.claim();
      })
  );
});

self.addEventListener('fetch', function(event) {
  if (event.request.method !== 'GET') {
    return;
  }

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(function() {
        return caches.match(OFFLINE_URL);
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(function(cachedResponse) {
      return cachedResponse || fetch(event.request);
    })
  );
});

// Gestion des erreurs
self.addEventListener('error', function(event) {
  console.error('Erreur Service Worker:', event.error);
});

self.addEventListener('unhandledrejection', function(event) {
  console.error('Promesse rejetée non gérée:', event.reason);
});

self.addEventListener('push', function (event) {
  console.log('Push notification reçue:', event);
  
  if (event.data) {
    try {
      const data = event.data.json();
      console.log('Données de notification:', data);
      
      const options = {
        body: data.body || 'Nouvelle notification',
        icon: data.icon || '/images/logoMaduka.png',
        badge: '/images/logoMaduka.png',
        vibrate: [100, 50, 100],
        data: {
          dateOfArrival: Date.now(),
          primaryKey: '2',
          url: data.url || '/',
        },
        actions: [
          {
            action: 'open',
            title: 'Ouvrir',
            icon: '/images/logoMaduka.png'
          },
          {
            action: 'close',
            title: 'Fermer'
          }
        ]
      };
      
      event.waitUntil(
        self.registration.showNotification(data.title || 'GoFid', options)
      );
    } catch (error) {
      console.error('Erreur lors du traitement de la notification:', error);
      // Notification de fallback
      const options = {
        body: 'Nouvelle notification de GoFid',
        icon: '/images/logoMaduka.png',
        badge: '/images/logoMaduka.png',
        vibrate: [100, 50, 100],
      };
      
      event.waitUntil(
        self.registration.showNotification('GoFid', options)
      );
    }
  } else {
    // Notification par défaut si pas de données
    const options = {
      body: 'Nouvelle notification de GoFid',
      icon: '/images/logoMaduka.png',
      badge: '/images/logoMaduka.png',
      vibrate: [100, 50, 100],
    };
    
    event.waitUntil(
      self.registration.showNotification('GoFid', options)
    );
  }
});

self.addEventListener('notificationclick', function (event) {
  console.log('Notification cliquée:', event);
  
  event.notification.close();
  
  if (event.action === 'close') {
    return;
  }
  
  // Cette ligne détermine l'URL à ouvrir lorsque l'utilisateur clique sur la notification.
  // Elle tente d'utiliser l'URL fournie dans les données de la notification (event.notification.data?.url).
  // Si aucune URL n'est spécifiée, elle utilise la racine du site ('/') par défaut.
  const urlToOpen = event.notification.data?.url || '/';
  
  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then(function(clientList) {
      // Vérifier si une fenêtre est déjà ouverte
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      
      // Ouvrir une nouvelle fenêtre si aucune n'est ouverte
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    }).catch(function(error) {
      console.error('Erreur lors de l\'ouverture de la fenêtre:', error);
    })
  );
});

self.addEventListener('notificationclose', function(event) {
  console.log('Notification fermée:', event);
});
