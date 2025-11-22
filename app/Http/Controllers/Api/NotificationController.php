<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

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
    public function index(Request $request): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;
            $userId = $request->user()->id;

            if (!$farmId) {
                return response()->json([
                    'success' => true,
                    'data' => [],
                    'unread_count' => 0,
                    'pagination' => [
                        'current_page' => 1,
                        'last_page' => 1,
                        'per_page' => 20,
                        'total' => 0,
                    ],
                ]);
            }

            $perPage = min($request->input('per_page', 20), 100);
            $notifications = Notification::where('farm_id', $farmId)
                ->where('user_id', $userId)
                ->latest('created_at')
                ->paginate($perPage);

            $unreadCount = Notification::where('farm_id', $farmId)
                ->where('user_id', $userId)
                ->whereNull('read_at')
                ->count();

            $notificationsData = $notifications->map(function ($notification) {
                return [
                    'id' => $notification->id,
                    'type' => $notification->type,
                    'subject' => $notification->subject,
                    'message' => $notification->message,
                    'status' => $notification->status,
                    'sent_at' => $notification->sent_at?->toISOString(),
                    'read_at' => $notification->read_at?->toISOString(),
                    'is_read' => $notification->read_at !== null,
                    'metadata' => $notification->metadata,
                    'created_at' => $notification->created_at->toISOString(),
                    'updated_at' => $notification->updated_at->toISOString(),
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $notificationsData,
                'unread_count' => $unreadCount,
                'pagination' => [
                    'current_page' => $notifications->currentPage(),
                    'last_page' => $notifications->lastPage(),
                    'per_page' => $notifications->perPage(),
                    'total' => $notifications->total(),
                    'from' => $notifications->firstItem(),
                    'to' => $notifications->lastItem(),
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve notifications.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get unread notifications count
     */
    public function unreadCount(Request $request): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;
            $userId = $request->user()->id;

            if (!$farmId) {
                return response()->json([
                    'success' => true,
                    'count' => 0,
                ]);
            }

            $count = Notification::where('farm_id', $farmId)
                ->where('user_id', $userId)
                ->whereNull('read_at')
                ->count();

            return response()->json([
                'success' => true,
                'count' => $count,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve unread count.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get unread notifications
     */
    public function unread(Request $request): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;
            $userId = $request->user()->id;

            if (!$farmId) {
                return response()->json([
                    'success' => true,
                    'data' => [],
                ]);
            }

            $limit = min($request->input('limit', 20), 100);
            $notifications = Notification::where('farm_id', $farmId)
                ->where('user_id', $userId)
                ->whereNull('read_at')
                ->latest('created_at')
                ->limit($limit)
                ->get();

            $notificationsData = $notifications->map(function ($notification) {
                return [
                    'id' => $notification->id,
                    'type' => $notification->type,
                    'subject' => $notification->subject,
                    'message' => $notification->message,
                    'status' => $notification->status,
                    'sent_at' => $notification->sent_at?->toISOString(),
                    'metadata' => $notification->metadata,
                    'created_at' => $notification->created_at->toISOString(),
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $notificationsData,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve unread notifications.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Mark notification as read
     */
    public function markAsRead(Request $request, int $id): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;
            $userId = $request->user()->id;

            $notification = Notification::where('farm_id', $farmId)
                ->where('user_id', $userId)
                ->findOrFail($id);

            if (!$notification->read_at) {
                $this->notificationService->markAsRead($notification);
            }

            return response()->json([
                'success' => true,
                'message' => 'Notification marked as read.',
                'data' => $notification->fresh(),
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Notification not found.',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to mark notification as read.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Mark all notifications as read
     */
    public function markAllAsRead(Request $request): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;
            $userId = $request->user()->id;

            if (!$farmId) {
                return response()->json([
                    'success' => false,
                    'message' => 'No farm selected.',
                ], 400);
            }

            $count = $this->notificationService->markAllAsRead($userId, $farmId);

            return response()->json([
                'success' => true,
                'message' => 'All notifications marked as read.',
                'count' => $count,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to mark all notifications as read.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}

