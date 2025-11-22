<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class TaskController extends Controller
{
    /**
     * Get paginated list of tasks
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

            $query = Task::where('farm_id', $farmId)
                ->with(['assignedTo:id,name,email', 'assignedBy:id,name,email']);

            // Filters
            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            if ($request->has('priority')) {
                $query->where('priority', $request->priority);
            }

            if ($request->has('assigned_to')) {
                $query->where('assigned_to', $request->assigned_to);
            }

            if ($request->has('category')) {
                $query->where('category', $request->category);
            }

            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            }

            if ($request->has('due_date_from')) {
                $query->where('due_date', '>=', $request->due_date_from);
            }

            if ($request->has('due_date_to')) {
                $query->where('due_date', '<=', $request->due_date_to);
            }

            // Pagination
            $perPage = $request->get('per_page', 15);
            $tasks = $query->orderBy('due_date', 'asc')
                ->orderBy('priority', 'desc')
                ->orderBy('created_at', 'desc')
                ->paginate($perPage);

            return response()->json([
                'success' => true,
                'data' => $tasks->items(),
                'pagination' => [
                    'current_page' => $tasks->currentPage(),
                    'last_page' => $tasks->lastPage(),
                    'per_page' => $tasks->perPage(),
                    'total' => $tasks->total(),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve tasks.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get single task details
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $user = $request->user();
            $farmId = $user->current_farm_id;

            $task = Task::where('farm_id', $farmId)
                ->with(['assignedTo:id,name,email', 'assignedBy:id,name,email', 'farm:id,name'])
                ->find($id);

            if (!$task) {
                return response()->json([
                    'success' => false,
                    'message' => 'Task not found.',
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $task,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve task.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}

