<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    /**
     * Get all notifications for the authenticated user
     */
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        $userId = $request->user()->id;

        if (!$farmId) {
            return Inertia::render('Notifications/Index', [
                'noFarm' => true,
                'notifications' => [
                    'data' => [],
                    'links' => [],
                    'from' => 0,
                    'to' => 0,
                    'total' => 0,
                ],
                'unreadCount' => 0,
            ]);
        }

        $notifications = $this->notificationService->getNotifications($userId, $farmId, 20);
        $unreadCount = $this->notificationService->getUnreadCount($userId, $farmId);

        return Inertia::render('Notifications/Index', [
            'notifications' => $notifications,
            'unreadCount' => $unreadCount,
        ]);
    }

    /**
     * Get unread notifications count (API endpoint)
     */
    public function unreadCount(Request $request)
    {
        $farmId = $request->user()->current_farm_id;
        $userId = $request->user()->id;

        if (!$farmId) {
            return response()->json(['count' => 0]);
        }

        $count = $this->notificationService->getUnreadCount($userId, $farmId);

        return response()->json(['count' => $count]);
    }

    /**
     * Get unread notifications (API endpoint)
     */
    public function unread(Request $request)
    {
        $farmId = $request->user()->current_farm_id;
        $userId = $request->user()->id;

        if (!$farmId) {
            return response()->json(['notifications' => []]);
        }

        $notifications = $this->notificationService->getUnreadNotifications($userId, $farmId);

        return response()->json([
            'notifications' => $notifications,
        ]);
    }

    /**
     * Mark notification as read
     */
    public function markAsRead(Request $request, Notification $notification)
    {
        // Verify notification belongs to user
        if ($notification->user_id !== $request->user()->id) {
            abort(403, 'Unauthorized');
        }

        $this->notificationService->markAsRead($notification);

        return response()->json([
            'success' => true,
            'notification' => $notification->fresh(),
        ]);
    }

    /**
     * Mark all notifications as read
     */
    public function markAllAsRead(Request $request)
    {
        $farmId = $request->user()->current_farm_id;
        $userId = $request->user()->id;

        if (!$farmId) {
            return response()->json(['success' => false, 'message' => 'No farm selected']);
        }

        $count = $this->notificationService->markAllAsRead($userId, $farmId);

        return response()->json([
            'success' => true,
            'count' => $count,
        ]);
    }
}
