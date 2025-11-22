import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';
import { Bell, CheckCheck, Clock, X } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import { PaginatedData } from '@/types';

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

interface Props {
    notifications: PaginatedData<Notification>;
    unreadCount: number;
    noFarm?: boolean;
}

export default function Index({ notifications, unreadCount, noFarm }: Props) {
    const { markAsRead, markAllAsRead } = useNotifications();

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} minutes ago`;
        if (diffHours < 24) return `${diffHours} hours ago`;
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString();
    };

    const handleMarkAsRead = async (notificationId: number) => {
        await markAsRead(notificationId);
    };

    const handleMarkAllAsRead = async () => {
        await markAllAsRead();
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout>
                <Head title="Notifications" />
                <Card>
                    <CardContent className="p-6 text-center">
                        <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">Please select a farm to view notifications.</p>
                    </CardContent>
                </Card>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout>
            <Head title="Notifications" />
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
                        <p className="text-sm text-gray-600 mt-1">
                            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
                        </p>
                    </div>
                    {unreadCount > 0 && (
                        <Button onClick={handleMarkAllAsRead} variant="outline" size="sm">
                            <CheckCheck className="h-4 w-4 mr-2" />
                            Mark all as read
                        </Button>
                    )}
                </div>

                {/* Notifications list */}
                {notifications.data.length === 0 ? (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <Bell className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No notifications</h3>
                            <p className="text-gray-600">You're all caught up! Check back later for updates.</p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {notifications.data.map((notification) => (
                            <Card
                                key={notification.id}
                                className={`transition-all hover:shadow-md ${
                                    notification.status !== 'read' ? 'border-blue-200 bg-blue-50/50' : ''
                                }`}
                            >
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start gap-3">
                                                {notification.status !== 'read' && (
                                                    <div className="h-2 w-2 rounded-full bg-blue-500 flex-shrink-0 mt-2" />
                                                )}
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="text-sm font-semibold text-gray-900 mb-1">
                                                        {notification.subject}
                                                    </h3>
                                                    <p className="text-sm text-gray-600 mb-2 whitespace-pre-wrap">
                                                        {notification.message}
                                                    </p>
                                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                                        <div className="flex items-center gap-1">
                                                            <Clock className="h-3 w-3" />
                                                            {formatTime(notification.created_at)}
                                                        </div>
                                                        {notification.metadata?.notification_type && (
                                                            <span className="px-2 py-1 bg-gray-100 rounded-full text-xs">
                                                                {notification.metadata.notification_type.replace(/_/g, ' ')}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        {notification.status !== 'read' && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleMarkAsRead(notification.id)}
                                                className="flex-shrink-0"
                                            >
                                                Mark as read
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}

                        {/* Pagination */}
                        {notifications.links && notifications.links.length > 3 && (
                            <div className="flex items-center justify-between mt-6">
                                <div className="text-sm text-gray-600">
                                    Showing {notifications.from} to {notifications.to} of {notifications.total} notifications
                                </div>
                                <div className="flex gap-2">
                                    {notifications.links.map((link, index) => {
                                        if (index === 0) {
                                            return (
                                                link.url && (
                                                    <Link
                                                        key={index}
                                                        href={link.url}
                                                        className={`px-3 py-2 text-sm rounded-md border ${
                                                            link.active
                                                                ? 'bg-primary text-white border-primary'
                                                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                                        }`}
                                                    >
                                                        Previous
                                                    </Link>
                                                )
                                            );
                                        }
                                        if (index === notifications.links.length - 1) {
                                            return (
                                                link.url && (
                                                    <Link
                                                        key={index}
                                                        href={link.url}
                                                        className={`px-3 py-2 text-sm rounded-md border ${
                                                            link.active
                                                                ? 'bg-primary text-white border-primary'
                                                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                                        }`}
                                                    >
                                                        Next
                                                    </Link>
                                                )
                                            );
                                        }
                                        return (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`px-3 py-2 text-sm rounded-md border ${
                                                    link.active
                                                        ? 'bg-primary text-white border-primary'
                                                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                                } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
