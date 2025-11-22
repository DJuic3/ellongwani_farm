import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { router } from '@inertiajs/react';

interface Notification {
    id: number;
    farm_id: number;
    user_id: number;
    type: string;
    subject: string;
    message: string;
    status: string;
    metadata?: Record<string, any>;
    created_at: string;
    read_at?: string;
}

interface UseNotificationsReturn {
    notifications: Notification[];
    unreadCount: number;
    loading: boolean;
    markAsRead: (notificationId: number) => Promise<void>;
    markAllAsRead: () => Promise<void>;
    refreshNotifications: () => Promise<void>;
}

export function useNotifications(): UseNotificationsReturn {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);

    const fetchNotifications = useCallback(async () => {
        try {
            const response = await axios.get('/api/notifications/unread');
            setNotifications(response.data.notifications || []);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchUnreadCount = useCallback(async () => {
        try {
            const response = await axios.get('/api/notifications/unread-count');
            setUnreadCount(response.data.count || 0);
        } catch (error) {
            console.error('Failed to fetch unread count:', error);
        }
    }, []);

    const markAsRead = useCallback(async (notificationId: number) => {
        try {
            await axios.post(`/api/notifications/${notificationId}/read`);
            
            // Update local state
            setNotifications(prev => 
                prev.map(n => 
                    n.id === notificationId 
                        ? { ...n, status: 'read', read_at: new Date().toISOString() }
                        : n
                )
            );
            
            // Update unread count
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    }, []);

    const markAllAsRead = useCallback(async () => {
        try {
            await axios.post('/api/notifications/mark-all-read');
            
            // Update local state
            setNotifications(prev => 
                prev.map(n => ({ ...n, status: 'read', read_at: new Date().toISOString() }))
            );
            
            setUnreadCount(0);
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    }, []);

    const refreshNotifications = useCallback(async () => {
        setLoading(true);
        await Promise.all([fetchNotifications(), fetchUnreadCount()]);
    }, [fetchNotifications, fetchUnreadCount]);

    useEffect(() => {
        refreshNotifications();

        // Set up polling as fallback (every 30 seconds)
        const pollInterval = setInterval(() => {
            fetchUnreadCount();
        }, 30000);

        // Listen for real-time notification events
        const handleNotificationReceived = (event: CustomEvent) => {
            const notification = event.detail;
            setNotifications(prev => [notification, ...prev]);
            setUnreadCount(prev => prev + 1);
        };

        window.addEventListener('notification-received', handleNotificationReceived as EventListener);

        return () => {
            clearInterval(pollInterval);
            window.removeEventListener('notification-received', handleNotificationReceived as EventListener);
        };
    }, [refreshNotifications, fetchUnreadCount]);

    return {
        notifications,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
        refreshNotifications,
    };
}
