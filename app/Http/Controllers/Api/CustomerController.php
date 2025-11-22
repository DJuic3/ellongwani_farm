<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class CustomerController extends Controller
{
    /**
     * Get list of customers with filtering and pagination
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

            $query = Customer::where('farm_id', $farmId);

            // Apply filters
            if ($request->has('search') && $request->search) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('contact_person', 'like', "%{$search}%");
                });
            }

            if ($request->has('customer_type') && $request->customer_type) {
                $query->where('customer_type', $request->customer_type);
            }

            if ($request->has('is_active') && $request->is_active !== null) {
                $query->where('is_active', $request->is_active);
            }

            // Get stats
            $stats = [
                'total_customers' => Customer::where('farm_id', $farmId)->count(),
                'active_customers' => Customer::where('farm_id', $farmId)->where('is_active', true)->count(),
                'inactive_customers' => Customer::where('farm_id', $farmId)->where('is_active', false)->count(),
            ];

            // Paginate
            $perPage = min($request->input('per_page', 15), 100);
            $customers = $query
                ->latest()
                ->paginate($perPage);

            // Transform data
            $customersData = $customers->map(function ($customer) {
                return [
                    'id' => $customer->id,
                    'name' => $customer->name,
                    'contact_person' => $customer->contact_person,
                    'email' => $customer->email,
                    'phone' => $customer->phone,
                    'address' => $customer->address,
                    'city' => $customer->city,
                    'state' => $customer->state,
                    'country' => $customer->country,
                    'postal_code' => $customer->postal_code,
                    'customer_type' => $customer->customer_type,
                    'tax_id' => $customer->tax_id,
                    'credit_limit' => (float) $customer->credit_limit,
                    'currency' => $customer->currency,
                    'is_active' => $customer->is_active,
                    'notes' => $customer->notes,
                    'created_at' => $customer->created_at->toISOString(),
                    'updated_at' => $customer->updated_at->toISOString(),
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $customersData,
                'stats' => $stats,
                'pagination' => [
                    'current_page' => $customers->currentPage(),
                    'last_page' => $customers->lastPage(),
                    'per_page' => $customers->perPage(),
                    'total' => $customers->total(),
                    'from' => $customers->firstItem(),
                    'to' => $customers->lastItem(),
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve customers.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get single customer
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

            $customer = Customer::where('farm_id', $farmId)->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $customer,
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Customer not found.',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve customer.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}

