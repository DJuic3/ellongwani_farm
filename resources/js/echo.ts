// Laravel Echo setup for WebSocket connections (supports Reverb and Pusher)
import Echo from 'laravel-echo';

declare global {
    interface Window {
        Pusher: any;
        Echo: InstanceType<typeof Echo>;
        farmId?: number;
        userId?: number;
    }
}

// Initialize Echo based on broadcaster
async function initializeEcho() {
    // Determine broadcaster type (reverb or pusher)
    const broadcaster =
        import.meta.env.VITE_BROADCAST_DRIVER ||
        import.meta.env.VITE_BROADCAST_CONNECTION ||
        (import.meta.env.VITE_REVERB_APP_KEY ? 'reverb' : 'pusher');
    const isReverb = broadcaster === 'reverb';

    if (!import.meta.env.VITE_PUSHER_APP_KEY && !import.meta.env.VITE_REVERB_APP_KEY) {
        return;
    }

    try {
        // Dynamic import of pusher-js
        const PusherModule = await import('pusher-js');
        window.Pusher = PusherModule.default;

        if (isReverb) {
            // Laravel Reverb configuration
            window.Echo = new Echo({
                broadcaster: 'reverb',
                key: import.meta.env.VITE_REVERB_APP_KEY,
                wsHost: import.meta.env.VITE_REVERB_HOST || 'localhost',
                wsPort: import.meta.env.VITE_REVERB_PORT || 80,
                wssPort: import.meta.env.VITE_REVERB_PORT || 443,
                forceTLS: (import.meta.env.VITE_REVERB_SCHEME || 'https') === 'https',
                enabledTransports: ['ws', 'wss'],
            });
        } else {
            // Pusher configuration
            window.Echo = new Echo({
                broadcaster: 'pusher',
                key: import.meta.env.VITE_PUSHER_APP_KEY,
                cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER || 'mt1',
                forceTLS: true,
                encrypted: true,
                enabledTransports: ['ws', 'wss'],
            });
        }

        setupListeners();
    } catch (error) {
        console.error('Failed to initialize Echo:', error);
    }
}

// Initialize Echo when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeEcho);
} else {
    initializeEcho();
}

function setupListeners() {
    if (!window.Echo) return;

    const farmId = window.farmId;
    const userId = window.userId;

    // Listen for notifications on farm channel (branch-scoped)
    if (farmId) {
        window.Echo.private(`farm.${farmId}`)
            .listen('.notification.created', (e: any) => {
                console.log('New notification:', e);
                const notification = e;
                // Dispatch custom event for notification handling
                window.dispatchEvent(new CustomEvent('notification-received', { detail: notification }));
            });
    }

    // Listen for notifications on user channel (direct messages)
    if (userId) {
        window.Echo.private(`App.Models.User.${userId}`)
            .listen('.notification.created', (e: any) => {
                console.log('Direct notification:', e);
                const notification = e;
                window.dispatchEvent(new CustomEvent('notification-received', { detail: notification }));
            });
    }

    // Listen for alerts
    if (farmId) {
        window.Echo.private(`farm.${farmId}`)
            .listen('.alert.created', (e: any) => {
                console.log('New alert:', e.alert);
                window.dispatchEvent(new CustomEvent('alert-created', { detail: e.alert }));
            });
    }

    // Listen for real-time updates
    if (farmId) {
        window.Echo.private(`farm.${farmId}`)
            .listen('.data.updated', (e: any) => {
                console.log('Data updated:', e);
                window.dispatchEvent(new CustomEvent('data-updated', { detail: e }));
            });
    }
}

export {};
