const CACHE_NAME = 'budget-buddy-v1.0.0';
const STATIC_CACHE = 'budget-buddy-static-v1.0.0';
const DYNAMIC_CACHE = 'budget-buddy-dynamic-v1.0.0';

// Files to cache immediately
const STATIC_FILES = [
    '/',
    '/css/global-styles.css',
    '/css/dashboard.css',
    '/css/auth.css',
    '/css/loader.css',
    '/js/main.js',
    '/js/dashboard-loader.js',
    '/js/global-loader.js',
    '/images/Budgeticoo.png',
    '/manifest.json'
];

// Install event - cache static files
self.addEventListener('install', (event) => {
    console.log('Service Worker: Installing...');
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then((cache) => {
                console.log('Service Worker: Caching static files');
                return cache.addAll(STATIC_FILES);
            })
            .then(() => {
                console.log('Service Worker: Static files cached');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('Service Worker: Error caching static files:', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activating...');
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                            console.log('Service Worker: Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('Service Worker: Activated');
                return self.clients.claim();
            })
    );
});

// Fetch event - serve from cache or network
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }

    // Skip external requests
    if (url.origin !== location.origin) {
        return;
    }

    // Handle API requests differently
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/expenses/') || url.pathname.startsWith('/analytics/')) {
        event.respondWith(handleApiRequest(request));
        return;
    }

    // Handle static assets
    if (isStaticAsset(url.pathname)) {
        event.respondWith(handleStaticAsset(request));
        return;
    }

    // Handle HTML pages
    if (request.headers.get('accept').includes('text/html')) {
        event.respondWith(handleHtmlRequest(request));
        return;
    }

    // Default: try network first, fallback to cache
    event.respondWith(
        fetch(request)
            .then((response) => {
                if (response.status === 200) {
                    const responseClone = response.clone();
                    caches.open(DYNAMIC_CACHE)
                        .then((cache) => {
                            cache.put(request, responseClone);
                        });
                }
                return response;
            })
            .catch(() => {
                return caches.match(request);
            })
    );
});

// Handle API requests - network only
function handleApiRequest(request) {
    return fetch(request)
        .catch(() => {
            // Return offline response for API requests
            return new Response(
                JSON.stringify({
                    error: 'You are offline. Please check your connection.',
                    offline: true
                }),
                {
                    status: 503,
                    statusText: 'Service Unavailable',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );
        });
}

// Handle static assets - cache first
function handleStaticAsset(request) {
    return caches.match(request)
        .then((response) => {
            if (response) {
                return response;
            }
            return fetch(request)
                .then((response) => {
                    if (response.status === 200) {
                        const responseClone = response.clone();
                        caches.open(STATIC_CACHE)
                            .then((cache) => {
                                cache.put(request, responseClone);
                            });
                    }
                    return response;
                });
        });
}

// Handle HTML requests - network first, fallback to cache
function handleHtmlRequest(request) {
    return fetch(request)
        .then((response) => {
            if (response.status === 200) {
                const responseClone = response.clone();
                caches.open(DYNAMIC_CACHE)
                    .then((cache) => {
                        cache.put(request, responseClone);
                    });
            }
            return response;
        })
        .catch(() => {
            return caches.match(request)
                .then((response) => {
                    if (response) {
                        return response;
                    }
                    // Return offline page
                    return caches.match('/offline.html')
                        .then((offlineResponse) => {
                            return offlineResponse || new Response(
                                '<html><body><h1>You are offline</h1><p>Please check your internet connection.</p></body></html>',
                                {
                                    headers: { 'Content-Type': 'text/html' }
                                }
                            );
                        });
                });
        });
}

// Check if request is for static asset
function isStaticAsset(pathname) {
    return pathname.match(/\.(css|js|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot)$/);
}

// Background sync for offline data
self.addEventListener('sync', (event) => {
    if (event.tag === 'background-sync') {
        event.waitUntil(doBackgroundSync());
    }
});

// Handle background sync
function doBackgroundSync() {
    // Sync any pending data when connection is restored
    return Promise.resolve();
}

// Listen for push events (Push Notifications)
self.addEventListener('push', function (event) {
    let data = {};
    if (event.data) {
        try {
            data = event.data.json();
        } catch (e) {
            data = { title: 'Notification', body: event.data.text() };
        }
    }
    const title = data.title || 'Budget Buddy';
    const options = {
        body: data.body || 'You have a new notification.',
        icon: '/images/icon-192x192.png',
        badge: '/images/icon-192x192.png',
        data: data.url ? { url: data.url } : {},
    };
    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});

// Handle notification click
self.addEventListener('notificationclick', function (event) {
    event.notification.close();
    const url = event.notification.data && event.notification.data.url;
    if (url) {
        event.waitUntil(
            clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
                for (const client of clientList) {
                    if (client.url === url && 'focus' in client) {
                        return client.focus();
                    }
                }
                if (clients.openWindow) {
                    return clients.openWindow(url);
                }
            })
        );
    }
}); 