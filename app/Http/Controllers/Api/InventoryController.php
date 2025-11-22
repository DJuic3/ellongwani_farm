<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\InventoryItem;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class InventoryController extends Controller
{
    /**
     * Get paginated list of inventory items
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

            $query = InventoryItem::where('farm_id', $farmId);

            // Filters
            if ($request->has('category')) {
                $query->where('category', $request->category);
            }

            if ($request->has('is_sellable')) {
                $query->where('is_sellable', $request->is_sellable === 'true' || $request->is_sellable === true);
            }

            if ($request->has('low_stock')) {
                if ($request->low_stock === 'true' || $request->low_stock === true) {
                    $query->whereRaw('quantity <= minimum_stock_level');
                }
            }

            if ($request->has('out_of_stock')) {
                if ($request->out_of_stock === 'true' || $request->out_of_stock === true) {
                    $query->where('quantity', '<=', 0);
                }
            }

            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('sku', 'like', "%{$search}%")
                        ->orWhere('barcode', 'like', "%{$search}%");
                });
            }

            // Pagination
            $perPage = $request->get('per_page', 15);
            $items = $query->orderBy('name', 'asc')
                ->orderBy('created_at', 'desc')
                ->paginate($perPage);

            // Add stock status to each item
            $items->getCollection()->transform(function ($item) {
                $item->stock_status = $this->getStockStatus($item);
                return $item;
            });

            return response()->json([
                'success' => true,
                'data' => $items->items(),
                'pagination' => [
                    'current_page' => $items->currentPage(),
                    'last_page' => $items->lastPage(),
                    'per_page' => $items->perPage(),
                    'total' => $items->total(),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve inventory items.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get single inventory item details
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $user = $request->user();
            $farmId = $user->current_farm_id;

            $item = InventoryItem::where('farm_id', $farmId)
                ->with(['farm:id,name'])
                ->find($id);

            if (!$item) {
                return response()->json([
                    'success' => false,
                    'message' => 'Inventory item not found.',
                ], 404);
            }

            $item->stock_status = $this->getStockStatus($item);

            return response()->json([
                'success' => true,
                'data' => $item,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve inventory item.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get stock status for an item
     */
    private function getStockStatus(InventoryItem $item): string
    {
        if ($item->quantity <= 0) {
            return 'out_of_stock';
        } elseif ($item->quantity <= $item->minimum_stock_level) {
            return 'low_stock';
        } else {
            return 'in_stock';
        }
    }
}

