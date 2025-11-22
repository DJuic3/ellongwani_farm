<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class ScheduleController extends Controller
{
    /**
     * Get paginated list of schedules
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            $farmId = $user->current_farm_id;

            if (!$farmId) {
                return response()->json([
                    'success' => false,
                    'message' => 'No farm selected.',
                ], 400);
            }

            $query = Schedule::where('farm_id', $farmId)
                ->with(['assignedTo:id,name,email']);

            // Filters
            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            if ($request->has('schedule_type')) {
                $query->where('schedule_type', $request->schedule_type);
            }

            if ($request->has('assigned_to')) {
                $query->where('assigned_to', $request->assigned_to);
            }

            if ($request->has('is_recurring')) {
                $query->where('is_recurring', $request->is_recurring === 'true' || $request->is_recurring === true);
            }

            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            }

            if ($request->has('start_date_from')) {
                $query->where('start_date', '>=', $request->start_date_from);
            }

            if ($request->has('start_date_to')) {
                $query->where('start_date', '<=', $request->start_date_to);
            }

            // Pagination
            $perPage = $request->get('per_page', 15);
            $schedules = $query->orderBy('start_date', 'asc')
                ->orderBy('scheduled_time', 'asc')
                ->orderBy('created_at', 'desc')
                ->paginate($perPage);

            return response()->json([
                'success' => true,
                'data' => $schedules->items(),
                'pagination' => [
                    'current_page' => $schedules->currentPage(),
                    'last_page' => $schedules->lastPage(),
                    'per_page' => $schedules->perPage(),
                    'total' => $schedules->total(),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve schedules.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get single schedule details
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $user = $request->user();
            $farmId = $user->current_farm_id;

            $schedule = Schedule::where('farm_id', $farmId)
                ->with(['assignedTo:id,name,email', 'farm:id,name'])
                ->find($id);

            if (!$schedule) {
                return response()->json([
                    'success' => false,
                    'message' => 'Schedule not found.',
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $schedule,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve schedule.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}

