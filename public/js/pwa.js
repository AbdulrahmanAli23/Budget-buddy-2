// PWA Management
class PWAManager {
    constructor() {
        this.deferredPrompt = null;
        this.installButton = null;
        this.isInstalled = false;

        // Wait for DOM to be ready before initializing
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        this.checkInstallation();
        this.setupEventListeners();
        this.setupServiceWorker();
        this.setupNotifications();
    }

    // Check if app is already installed
    checkInstallation() {
        if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
            this.isInstalled = true;
            console.log('App is running in standalone mode');
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Listen for beforeinstallprompt event
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallButton();
        });

        // Listen for appinstalled event
        window.addEventListener('appinstalled', (evt) => {
            this.isInstalled = true;
            this.hideInstallButton();
            this.showToast('Budget Buddy has been installed!', 'success');
            console.log('App was installed');
        });

        // Listen for online/offline events
        window.addEventListener('online', () => {
            this.showToast('You are back online!', 'success');
            this.updateConnectionStatus(true);
        });

        window.addEventListener('offline', () => {
            this.showToast('You are offline. Some features may be limited.', 'warning');
            this.updateConnectionStatus(false);
        });
    }

    // Setup Service Worker
    async setupServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('Service Worker registered:', registration);

                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            this.showUpdateNotification();
                        }
                    });
                });

            } catch (error) {
                console.error('Service Worker registration failed:', error);
            }
        }
    }

    // Setup notifications
    async setupNotifications() {
        if ('Notification' in window) {
            if (Notification.permission === 'default') {
                this.showNotificationPermission();
            }
        }
    }

    // Show install button
    showInstallButton() {
        if (this.isInstalled) return;

        // Check if document.body exists
        if (!document.body) {
            console.warn('Document body not ready, skipping install button');
            return;
        }

        // Create install button if it doesn't exist
        if (!this.installButton) {
            this.installButton = document.createElement('div');
            this.installButton.className = 'pwa-install-button';
            this.installButton.innerHTML = `
                <button class="install-btn" onclick="pwaManager.installApp()">
                    <i class="fas fa-download"></i>
                    Install App
                </button>
            `;
            document.body.appendChild(this.installButton);
        }

        this.installButton.style.display = 'block';
    }

    // Hide install button
    hideInstallButton() {
        if (this.installButton) {
            this.installButton.style.display = 'none';
        }
    }

    // Install app
    async installApp() {
        if (!this.deferredPrompt) {
            this.showToast('Installation not available', 'error');
            return;
        }

        this.deferredPrompt.prompt();
        const { outcome } = await this.deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            console.log('User accepted the install prompt');
        } else {
            console.log('User dismissed the install prompt');
        }

        this.deferredPrompt = null;
        this.hideInstallButton();
    }

    // Show update notification
    showUpdateNotification() {
        // Check if document.body exists
        if (!document.body) {
            console.warn('Document body not ready, skipping update notification');
            return;
        }

        const updateNotification = document.createElement('div');
        updateNotification.className = 'pwa-update-notification';
        updateNotification.innerHTML = `
            <div class="update-content">
                <i class="fas fa-sync-alt"></i>
                <span>New version available</span>
                <button onclick="pwaManager.updateApp()">Update</button>
                <button onclick="this.parentElement.parentElement.remove()">Later</button>
            </div>
        `;
        document.body.appendChild(updateNotification);
    }

    // Update app
    updateApp() {
        window.location.reload();
    }

    // Show notification permission request
    showNotificationPermission() {
        // Check if document.body exists
        if (!document.body) {
            console.warn('Document body not ready, skipping notification permission request');
            return;
        }

        const permissionNotification = document.createElement('div');
        permissionNotification.className = 'pwa-permission-notification';
        permissionNotification.innerHTML = `
            <div class="permission-content">
                <i class="fas fa-bell"></i>
                <span>Enable notifications for budget alerts</span>
                <button onclick="pwaManager.requestNotificationPermission()">Enable</button>
                <button onclick="this.parentElement.parentElement.remove()">Not now</button>
            </div>
        `;
        document.body.appendChild(permissionNotification);
    }

    // Request notification permission
    async requestNotificationPermission() {
        if ('Notification' in window) {
            const permission = await Notification.requestPermission();
            // إخفاء الرسالة بعد الضغط على Enable
            const notifElem = document.querySelector('.pwa-permission-notification');
            if (notifElem) notifElem.remove();
            if (permission === 'granted') {
                this.showToast('Notifications enabled!', 'success');
                this.registerPush();
            }
        }
    }

    // Register for Push Notifications (Web Push)
    async registerPush() {
        if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
            console.warn('Push messaging is not supported');
            return;
        }
        try {
            const registration = await navigator.serviceWorker.ready;
            // Get public VAPID key from server
            const vapidRes = await fetch('/api/notifications/vapidPublicKey');
            const vapidPublicKey = await vapidRes.text();
            const convertedVapidKey = this.urlBase64ToUint8Array(vapidPublicKey);
            // Subscribe
            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: convertedVapidKey
            });
            // Send subscription to server
            await fetch('/api/notifications/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(subscription)
            });
            console.log('Push subscription registered!');
        } catch (err) {
            console.error('Push registration failed:', err);
        }
    }

    // Helper: Convert VAPID key
    urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding)
            .replace(/-/g, '+')
            .replace(/_/g, '/');
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    }

    // Send notification
    sendNotification(title, options = {}) {
        if ('Notification' in window && Notification.permission === 'granted') {
            const notification = new Notification(title, {
                icon: '/images/icon-192x192.png',
                badge: '/images/icon-72x72.png',
                ...options
            });

            notification.onclick = () => {
                window.focus();
                notification.close();
            };
        }
    }

    // Update connection status
    updateConnectionStatus(isOnline) {
        const statusIndicator = document.querySelector('.connection-status');
        if (statusIndicator) {
            statusIndicator.className = `connection-status ${isOnline ? 'online' : 'offline'}`;
            statusIndicator.innerHTML = `
                <i class="fas fa-${isOnline ? 'wifi' : 'wifi-slash'}"></i>
                ${isOnline ? 'Online' : 'Offline'}
            `;
        }
    }

    // Show toast notification
    showToast(message, type = 'info') {
        // Check if document.body exists
        if (!document.body) {
            console.warn('Document body not ready, skipping toast notification');
            return;
        }

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;

        // Get current theme
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 12px;
            font-weight: 600;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            max-width: 350px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
            backdrop-filter: blur(10px);
            font-size: 14px;
            border: 2px solid;
        `;

        if (type === 'success') {
            toast.style.background = isDark ? 'var(--pwa-card-bg)' : 'linear-gradient(135deg, #28a745, #20c997)';
            toast.style.color = isDark ? 'var(--pwa-text)' : 'white';
            toast.style.borderColor = 'var(--pwa-success)';
        } else if (type === 'error') {
            toast.style.background = isDark ? 'var(--pwa-card-bg)' : 'linear-gradient(135deg, #dc3545, #e74c3c)';
            toast.style.color = isDark ? 'var(--pwa-text)' : 'white';
            toast.style.borderColor = 'var(--pwa-error)';
        } else if (type === 'warning') {
            toast.style.background = isDark ? 'var(--pwa-card-bg)' : 'linear-gradient(135deg, #ffc107, #fd7e14)';
            toast.style.color = isDark ? 'var(--pwa-text)' : '#333';
            toast.style.borderColor = 'var(--pwa-warning)';
        } else {
            toast.style.background = isDark ? 'var(--pwa-card-bg)' : 'linear-gradient(135deg, #17a2b8, #6f42c1)';
            toast.style.color = isDark ? 'var(--pwa-text)' : 'white';
            toast.style.borderColor = 'var(--pwa-primary)';
        }

        // Add text shadow for dark mode
        if (isDark) {
            toast.style.textShadow = 'none';
        } else {
            toast.style.textShadow = '0 1px 2px rgba(0, 0, 0, 0.2)';
        }

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 4000);
    }

    // Get app info
    getAppInfo() {
        return {
            isInstalled: this.isInstalled,
            isOnline: navigator.onLine,
            hasServiceWorker: 'serviceWorker' in navigator,
            hasNotifications: 'Notification' in window,
            notificationPermission: Notification.permission
        };
    }
}

// Initialize PWA Manager
const pwaManager = new PWAManager();

// Add PWA styles
const pwaStyles = `
    :root {
        --pwa-card-bg: var(--card-bg, #1a1a1a);
        --pwa-text: var(--text, #ffffff);
        --pwa-primary: var(--primary, #6366f1);
        --pwa-primary-hover: var(--primary-hover, #4f46e5);
        --pwa-secondary: var(--secondary, #6c757d);
        --pwa-secondary-hover: var(--secondary-hover, #5a6268);
        --pwa-success: var(--success, #28a745);
        --pwa-error: var(--error, #dc3545);
        --pwa-warning: var(--warning, #ffc107);
        --pwa-border: var(--border-color, rgba(255, 255, 255, 0.1));
    }

    .pwa-install-button {
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 1000;
        animation: slideInUp 0.3s ease;
    }

    .install-btn {
        background: var(--pwa-primary);
        color: white;
        border: 2px solid var(--pwa-primary);
        padding: 12px 20px;
        border-radius: 25px;
        font-size: 14px;
        cursor: pointer;
        box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3);
        transition: transform 0.3s ease, box-shadow 0.3s ease, background 0.3s ease;
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
    }

    .install-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(99, 102, 241, 0.4);
        background: var(--pwa-primary-hover);
        border-color: var(--pwa-primary-hover);
    }

    .pwa-update-notification,
    .pwa-permission-notification {
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--pwa-card-bg);
        color: var(--pwa-text);
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
        z-index: 10000;
        animation: slideInDown 0.3s ease;
        border: 2px solid var(--pwa-primary);
        backdrop-filter: blur(10px);
    }

    .update-content,
    .permission-content {
        padding: 15px 20px;
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 14px;
        color: var(--pwa-text);
    }

    .update-content button,
    .permission-content button {
        background: var(--pwa-primary);
        color: white;
        border: 1px solid var(--pwa-primary);
        padding: 6px 12px;
        border-radius: 15px;
        font-size: 12px;
        cursor: pointer;
        margin-left: 5px;
        transition: all 0.3s ease;
        font-weight: 500;
    }

    .update-content button:hover,
    .permission-content button:hover {
        background: var(--pwa-primary-hover);
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
    }

    .update-content button:last-child,
    .permission-content button:last-child {
        background: var(--pwa-secondary);
        border-color: var(--pwa-secondary);
    }

    .update-content button:last-child:hover,
    .permission-content button:last-child:hover {
        background: var(--pwa-secondary-hover);
    }

    .connection-status {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 12px;
        padding: 6px 10px;
        border-radius: 15px;
        background: var(--pwa-card-bg);
        backdrop-filter: blur(10px);
        border: 1px solid var(--pwa-border);
        font-weight: 500;
        transition: all 0.3s ease;
        color: var(--pwa-text);
    }

    .connection-status.online {
        color: var(--pwa-success);
        background: rgba(40, 167, 69, 0.1);
        border-color: rgba(40, 167, 69, 0.3);
    }

    .connection-status.offline {
        color: var(--pwa-error);
        background: rgba(220, 53, 69, 0.1);
        border-color: rgba(220, 53, 69, 0.3);
    }

    @keyframes slideInUp {
        from {
            transform: translateY(100%);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }

    @keyframes slideInDown {
        from {
            transform: translateX(-50%) translateY(-100%);
            opacity: 0;
        }
        to {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
        }
    }

    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;

// Add styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = pwaStyles;
document.head.appendChild(styleSheet);

// Export for global use
window.pwaManager = pwaManager; 