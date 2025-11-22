<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class ProfileController extends Controller
{
    /**
     * Get authenticated user profile details
     */
    public function show(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated.',
                ], 401);
            }

            // Safely load relationships
            try {
                $user->loadMissing([
                    'currentFarm:id,name,address,city,state,country,timezone,currency',
                    'farms:id,name,address,city,state,country',
                    'roles:id,name',
                ]);
            } catch (\Exception $e) {
                Log::warning('Error loading user relationships: ' . $e->getMessage());
            }

            // Safely load staff relationships if staff exists
            if ($user->staff) {
                try {
                    $user->loadMissing([
                        'staff.farm:id,name,address,city,state,country',
                        'staff.position:id,name',
                        'staff.department:id,name',
                    ]);
                } catch (\Exception $e) {
                    Log::warning('Error loading staff relationships: ' . $e->getMessage());
                }
            }

            $profile = [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'current_farm_id' => $user->current_farm_id,
                'current_farm' => $user->currentFarm ? [
                    'id' => $user->currentFarm->id,
                    'name' => $user->currentFarm->name,
                    'address' => $user->currentFarm->address ?? null,
                    'city' => $user->currentFarm->city ?? null,
                    'state' => $user->currentFarm->state ?? null,
                    'country' => $user->currentFarm->country ?? null,
                    'timezone' => $user->currentFarm->timezone ?? null,
                    'currency' => $user->currentFarm->currency ?? null,
                ] : null,
                'farms' => $user->farms ? $user->farms->map(function ($farm) {
                    return [
                        'id' => $farm->id,
                        'name' => $farm->name,
                        'address' => $farm->address ?? null,
                        'city' => $farm->city ?? null,
                        'state' => $farm->state ?? null,
                        'country' => $farm->country ?? null,
                    ];
                })->values() : [],
                'roles' => $user->roles ? $user->roles->pluck('name')->values() : [],
                'permissions' => $user->getAllPermissions() ? $user->getAllPermissions()->pluck('name')->values() : [],
                'created_at' => $user->created_at?->toISOString(),
                'updated_at' => $user->updated_at?->toISOString(),
                'email_verified_at' => $user->email_verified_at?->toISOString(),
                'staff' => $user->staff ? [
                    'employee_id' => $user->staff->employee_id ?? null,
                    'first_name' => $user->staff->first_name ?? null,
                    'last_name' => $user->staff->last_name ?? null,
                    'email' => $user->staff->email ?? null,
                    'phone' => $user->staff->phone ?? null,
                    'address' => $user->staff->address ?? null,
                    'date_of_birth' => $user->staff->date_of_birth?->toDateString(),
                    'employment_type' => $user->staff->employment_type ?? null,
                    'position' => $user->staff->position?->name ?? null,
                    'department' => $user->staff->department?->name ?? null,
                    'wage_type' => $user->staff->wage_type ?? null,
                    'wage_amount' => $user->staff->wage_amount ?? null,
                    'currency' => $user->staff->currency ?? null,
                    'status' => $user->staff->status ?? null,
                    'hire_date' => $user->staff->hire_date?->toDateString(),
                    'notes' => $user->staff->notes ?? null,
                    'farm' => $user->staff->farm ? [
                        'id' => $user->staff->farm->id,
                        'name' => $user->staff->farm->name,
                        'address' => $user->staff->farm->address ?? null,
                        'city' => $user->staff->farm->city ?? null,
                        'state' => $user->staff->farm->state ?? null,
                        'country' => $user->staff->farm->country ?? null,
                    ] : null,
                ] : null,
            ];

            return response()->json([
                'success' => true,
                'data' => $profile,
            ]);

        } catch (\Exception $e) {
            Log::error('ProfileController error: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve profile.',
                'error' => config('app.debug') ? $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine() : null,
            ], 500);
        }
    }
}

