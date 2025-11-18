// Laravel Echo and Pusher setup for WebSocket connections
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

declare global {
    interface Window {
        Pusher: typeof Pusher;
        Echo: InstanceType<typeof Echo>;
        farmId?: number;
    }
}

// Only initialize if Pusher is configured
if (import.meta.env.VITE_PUSHER_APP_KEY) {
    window.Pusher = Pusher;

    window.Echo = new Echo({
        broadcaster: 'pusher',
        key: import.meta.env.VITE_PUSHER_APP_KEY,
        cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER || 'mt1',
        forceTLS: true,
        encrypted: true,
        enabledTransports: ['ws', 'wss'],
    });

    // Listen for notifications on farm channel
    if (window.farmId) {
        window.Echo.private(`farm.${window.farmId}`)
            .notification((notification: any) => {
                console.log('New notification:', notification);
                // Dispatch custom event for notification handling
                window.dispatchEvent(new CustomEvent('notification-received', { detail: notification }));
            });

        // Listen for alerts
        window.Echo.private(`farm.${window.farmId}`)
            .listen('.alert.created', (e: any) => {
                console.log('New alert:', e.alert);
                window.dispatchEvent(new CustomEvent('alert-created', { detail: e.alert }));
            });

        // Listen for real-time updates
        window.Echo.private(`farm.${window.farmId}`)
            .listen('.data.updated', (e: any) => {
                console.log('Data updated:', e);
                window.dispatchEvent(new CustomEvent('data-updated', { detail: e }));
            });
    }
}

export {};
