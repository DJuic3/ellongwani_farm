<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Sale;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class SaleController extends Controller
{
    /**
     * Get list of sales with filtering and pagination
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;

            if (!$farmId) {
                return response()->json([
                    'success' => false,
                    'message' => 'No farm selected. Please select a farm first.',
                ], 400);
            }

            // Build query
            $query = Sale::where('farm_id', $farmId);

            // Apply filters
            if ($request->has('search') && $request->search) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('sale_number', 'like', "%{$search}%")
                        ->orWhereHas('customer', function ($q) use ($search) {
                            $q->where('name', 'like', "%{$search}%");
                        });
                });
            }

            if ($request->has('customer_id') && $request->customer_id) {
                $query->where('customer_id', $request->customer_id);
            }

            if ($request->has('cashier_id') && $request->cashier_id) {
                $query->where('cashier_id', $request->cashier_id);
            }

            if ($request->has('status') && $request->status) {
                $query->where('status', $request->status);
            }

            if ($request->has('currency') && $request->currency) {
                $query->where('currency', $request->currency);
            }

            // Date range filter
            if ($request->has('date_from') && $request->date_from) {
                $query->where('sale_date', '>=', $request->date_from);
            }

            if ($request->has('date_to') && $request->date_to) {
                $query->where('sale_date', '<=', $request->date_to);
            }

            // Get statistics before pagination
            $statsQuery = clone $query;
            $stats = [
                'total_sales' => $statsQuery->where('status', 'completed')->count(),
                'total_amount' => $statsQuery->where('status', 'completed')->sum('total_amount'),
                'today_sales' => (clone $query)->where('sale_date', Carbon::today())->where('status', 'completed')->count(),
                'today_amount' => (clone $query)->where('sale_date', Carbon::today())->where('status', 'completed')->sum('total_amount'),
            ];

            // Get paginated sales
            $perPage = min($request->input('per_page', 15), 100); // Max 100 per page
            $sales = $query
                ->with(['customer:id,name,email,phone', 'cashier:id,name,email', 'items', 'payments'])
                ->withCount('items')
                ->latest('sale_date')
                ->latest('sale_time')
                ->paginate($perPage);

            // Transform sales data
            $salesData = $sales->map(function ($sale) {
                return [
                    'id' => $sale->id,
                    'sale_number' => $sale->sale_number,
                    'customer' => $sale->customer ? [
                        'id' => $sale->customer->id,
                        'name' => $sale->customer->name,
                        'email' => $sale->customer->email,
                        'phone' => $sale->customer->phone,
                    ] : null,
                    'cashier' => $sale->cashier ? [
                        'id' => $sale->cashier->id,
                        'name' => $sale->cashier->name,
                        'email' => $sale->cashier->email,
                    ] : null,
                    'sale_date' => $sale->sale_date->toDateString(),
                    'sale_time' => $sale->sale_time->format('H:i:s'),
                    'subtotal' => (float) $sale->subtotal,
                    'tax_amount' => (float) $sale->tax_amount,
                    'discount_amount' => (float) $sale->discount_amount,
                    'total_amount' => (float) $sale->total_amount,
                    'currency' => $sale->currency,
                    'status' => $sale->status,
                    'notes' => $sale->notes,
                    'items_count' => $sale->items_count,
                    'items' => $sale->items->map(function ($item) {
                        return [
                            'id' => $item->id,
                            'item_name' => $item->item_name,
                            'sku' => $item->sku,
                            'quantity' => (float) $item->quantity,
                            'unit' => $item->unit,
                            'unit_price' => (float) $item->unit_price,
                            'discount_amount' => (float) $item->discount_amount,
                            'tax_amount' => (float) $item->tax_amount,
                            'total_price' => (float) $item->total_price,
                        ];
                    }),
                    'payments' => $sale->payments->map(function ($payment) {
                        return [
                            'id' => $payment->id,
                            'payment_method' => $payment->payment_method,
                            'amount' => (float) $payment->amount,
                            'currency' => $payment->currency,
                            'transaction_reference' => $payment->transaction_reference,
                            'paid_at' => $payment->paid_at?->toISOString(),
                        ];
                    }),
                    'created_at' => $sale->created_at->toISOString(),
                    'updated_at' => $sale->updated_at->toISOString(),
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $salesData,
                'stats' => $stats,
                'pagination' => [
                    'current_page' => $sales->currentPage(),
                    'last_page' => $sales->lastPage(),
                    'per_page' => $sales->perPage(),
                    'total' => $sales->total(),
                    'from' => $sales->firstItem(),
                    'to' => $sales->lastItem(),
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve sales.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get single sale details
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

            $sale = Sale::where('farm_id', $farmId)
                ->with(['customer', 'cashier', 'items', 'payments'])
                ->findOrFail($id);

            $saleData = [
                'id' => $sale->id,
                'sale_number' => $sale->sale_number,
                'customer' => $sale->customer,
                'cashier' => $sale->cashier,
                'sale_date' => $sale->sale_date->toDateString(),
                'sale_time' => $sale->sale_time->format('H:i:s'),
                'subtotal' => (float) $sale->subtotal,
                'tax_amount' => (float) $sale->tax_amount,
                'discount_amount' => (float) $sale->discount_amount,
                'total_amount' => (float) $sale->total_amount,
                'currency' => $sale->currency,
                'status' => $sale->status,
                'notes' => $sale->notes,
                'fiscal_receipt_number' => $sale->fiscal_receipt_number,
                'items' => $sale->items,
                'payments' => $sale->payments,
                'created_at' => $sale->created_at->toISOString(),
                'updated_at' => $sale->updated_at->toISOString(),
            ];

            return response()->json([
                'success' => true,
                'data' => $saleData,
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Sale not found.',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve sale.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}

