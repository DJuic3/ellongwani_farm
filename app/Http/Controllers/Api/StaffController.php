<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Staff;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class StaffController extends Controller
{
    /**
     * Get list of staff with filtering and pagination
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;

            if (!$farmId) {
                return response()->json([
                    'success' => false,
                    'message' => 'No farm selected.',
                ], 400);
            }

            $query = Staff::where('farm_id', $farmId)
                ->with(['position:id,name', 'department:id,name', 'farm:id,name']);

            // Apply filters
            if ($request->has('search') && $request->search) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('employee_id', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            }

            if ($request->has('status') && $request->status) {
                $query->where('status', $request->status);
            }

            if ($request->has('employment_type') && $request->employment_type) {
                $query->where('employment_type', $request->employment_type);
            }

            if ($request->has('position_id') && $request->position_id) {
                $query->where('position_id', $request->position_id);
            }

            if ($request->has('department_id') && $request->department_id) {
                $query->where('department_id', $request->department_id);
            }

            // Get stats
            $stats = [
                'total_staff' => Staff::where('farm_id', $farmId)->count(),
                'active_staff' => Staff::where('farm_id', $farmId)->where('status', 'active')->count(),
                'inactive_staff' => Staff::where('farm_id', $farmId)->where('status', '!=', 'active')->count(),
            ];

            // Paginate
            $perPage = min($request->input('per_page', 15), 100);
            $staff = $query
                ->latest('hire_date')
                ->paginate($perPage);

            // Transform data
            $staffData = $staff->map(function ($member) {
                return [
                    'id' => $member->id,
                    'employee_id' => $member->employee_id,
                    'first_name' => $member->first_name,
                    'last_name' => $member->last_name,
                    'full_name' => $member->first_name . ' ' . $member->last_name,
                    'email' => $member->email,
                    'phone' => $member->phone,
                    'address' => $member->address,
                    'date_of_birth' => $member->date_of_birth?->toDateString(),
                    'hire_date' => $member->hire_date?->toDateString(),
                    'employment_type' => $member->employment_type,
                    'position' => $member->position ? [
                        'id' => $member->position->id,
                        'name' => $member->position->name,
                    ] : null,
                    'department' => $member->department ? [
                        'id' => $member->department->id,
                        'name' => $member->department->name,
                    ] : null,
                    'wage_type' => $member->wage_type,
                    'wage_amount' => (float) $member->wage_amount,
                    'currency' => $member->currency,
                    'status' => $member->status,
                    'notes' => $member->notes,
                    'created_at' => $member->created_at->toISOString(),
                    'updated_at' => $member->updated_at->toISOString(),
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $staffData,
                'stats' => $stats,
                'pagination' => [
                    'current_page' => $staff->currentPage(),
                    'last_page' => $staff->lastPage(),
                    'per_page' => $staff->perPage(),
                    'total' => $staff->total(),
                    'from' => $staff->firstItem(),
                    'to' => $staff->lastItem(),
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve staff.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get single staff member
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;

            if (!$farmId) {
                return response()->json([
                    'success' => false,
                    'message' => 'No farm selected.',
                ], 400);
            }

            $staff = Staff::where('farm_id', $farmId)
                ->with(['position', 'department', 'farm'])
                ->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $staff,
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Staff member not found.',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve staff member.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}

