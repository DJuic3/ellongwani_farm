<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class SupplierController extends Controller
{
    /**
     * Get list of suppliers with filtering and pagination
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

            $query = Supplier::where('farm_id', $farmId);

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

            if ($request->has('is_active') && $request->is_active !== null) {
                $query->where('is_active', $request->is_active);
            }

            // Get stats
            $stats = [
                'total_suppliers' => Supplier::where('farm_id', $farmId)->count(),
                'active_suppliers' => Supplier::where('farm_id', $farmId)->where('is_active', true)->count(),
                'inactive_suppliers' => Supplier::where('farm_id', $farmId)->where('is_active', false)->count(),
            ];

            // Paginate
            $perPage = min($request->input('per_page', 15), 100);
            $suppliers = $query
                ->latest()
                ->paginate($perPage);

            // Transform data
            $suppliersData = $suppliers->map(function ($supplier) {
                return [
                    'id' => $supplier->id,
                    'name' => $supplier->name,
                    'contact_person' => $supplier->contact_person,
                    'email' => $supplier->email,
                    'phone' => $supplier->phone,
                    'address' => $supplier->address,
                    'city' => $supplier->city,
                    'state' => $supplier->state,
                    'country' => $supplier->country,
                    'postal_code' => $supplier->postal_code,
                    'products_services' => $supplier->products_services,
                    'payment_terms' => $supplier->payment_terms,
                    'tax_id' => $supplier->tax_id,
                    'is_active' => $supplier->is_active,
                    'notes' => $supplier->notes,
                    'created_at' => $supplier->created_at->toISOString(),
                    'updated_at' => $supplier->updated_at->toISOString(),
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $suppliersData,
                'stats' => $stats,
                'pagination' => [
                    'current_page' => $suppliers->currentPage(),
                    'last_page' => $suppliers->lastPage(),
                    'per_page' => $suppliers->perPage(),
                    'total' => $suppliers->total(),
                    'from' => $suppliers->firstItem(),
                    'to' => $suppliers->lastItem(),
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve suppliers.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get single supplier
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

            $supplier = Supplier::where('farm_id', $farmId)->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $supplier,
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Supplier not found.',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve supplier.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}

