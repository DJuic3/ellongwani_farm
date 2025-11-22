<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Transaction;
use App\Models\InventoryItem;
use App\Models\ProductionRecord;
use App\Models\YieldRecord;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ReportController extends Controller
{
    /**
     * Get comprehensive reports for the farm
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

            // Get date range (default to last 12 months)
            $startDate = $request->input('start_date', now()->subMonths(12)->startOfMonth()->toDateString());
            $endDate = $request->input('end_date', now()->endOfMonth()->toDateString());
            $startCarbon = Carbon::parse($startDate);
            $endCarbon = Carbon::parse($endDate);

            // Validate date range
            if ($startCarbon->gt($endCarbon)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Start date must be before end date.',
                ], 422);
            }

            // Limit date range to prevent performance issues (max 5 years)
            if ($startCarbon->diffInYears($endCarbon) > 5) {
                return response()->json([
                    'success' => false,
                    'message' => 'Date range cannot exceed 5 years.',
                ], 422);
            }

            $reportType = $request->input('type', 'all'); // 'all', 'sales', 'financial', 'inventory', 'livestock', 'crops'

            $reports = [];

            if ($reportType === 'all' || $reportType === 'sales') {
                $reports['sales'] = $this->getSalesReports($farmId, $startCarbon, $endCarbon);
            }

            if ($reportType === 'all' || $reportType === 'financial') {
                $reports['financial'] = $this->getFinancialReports($farmId, $startCarbon, $endCarbon);
            }

            if ($reportType === 'all' || $reportType === 'inventory') {
                $reports['inventory'] = $this->getInventoryReports($farmId);
            }

            if ($reportType === 'all' || $reportType === 'livestock') {
                $reports['livestock'] = $this->getLivestockReports($farmId, $startCarbon, $endCarbon);
            }

            if ($reportType === 'all' || $reportType === 'crops') {
                $reports['crops'] = $this->getCropReports($farmId, $startCarbon, $endCarbon);
            }

            return response()->json([
                'success' => true,
                'data' => $reports,
                'period' => [
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to generate reports.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    // ========== SALES REPORTS ==========
    private function getSalesReports(int $farmId, Carbon $startDate, Carbon $endDate): array
    {
        $sales = Sale::where('farm_id', $farmId)
            ->whereBetween('sale_date', [$startDate, $endDate])
            ->where('status', 'completed')
            ->with(['items', 'customer', 'cashier'])
            ->get();

        $totalSales = $sales->sum('total_amount');
        $totalCount = $sales->count();
        $avgTransaction = $totalCount > 0 ? $totalSales / $totalCount : 0;

        // Sales by Product
        $salesByProduct = SaleItem::whereHas('sale', function ($q) use ($farmId, $startDate, $endDate) {
            $q->where('farm_id', $farmId)
              ->whereBetween('sale_date', [$startDate, $endDate])
              ->where('status', 'completed');
        })
        ->select('item_name', 'inventory_item_id')
        ->selectRaw('SUM(quantity) as total_quantity')
        ->selectRaw('SUM(total_price) as total_revenue')
        ->groupBy('item_name', 'inventory_item_id')
        ->orderByDesc('total_revenue')
        ->limit(20)
        ->get()
        ->map(function ($item) {
            return [
                'item_name' => $item->item_name,
                'inventory_item_id' => $item->inventory_item_id,
                'total_quantity' => (float) $item->total_quantity,
                'total_revenue' => (float) $item->total_revenue,
            ];
        });

        // Sales by Customer
        $salesByCustomer = Sale::where('farm_id', $farmId)
            ->whereBetween('sale_date', [$startDate, $endDate])
            ->where('status', 'completed')
            ->whereNotNull('customer_id')
            ->with('customer')
            ->get()
            ->groupBy('customer_id')
            ->map(function ($customerSales) {
                return [
                    'customer' => $customerSales->first()->customer?->only(['id', 'name', 'email', 'phone']),
                    'total_sales' => (float) $customerSales->sum('total_amount'),
                    'transaction_count' => $customerSales->count(),
                ];
            })
            ->sortByDesc('total_sales')
            ->take(20)
            ->values();

        // Sales by Payment Method
        $salesByPayment = DB::table('sale_payments')
            ->join('sales', 'sale_payments.sale_id', '=', 'sales.id')
            ->where('sales.farm_id', $farmId)
            ->whereBetween('sales.sale_date', [$startDate, $endDate])
            ->where('sales.status', 'completed')
            ->select('sale_payments.payment_method')
            ->selectRaw('SUM(sale_payments.amount) as total')
            ->selectRaw('COUNT(*) as count')
            ->groupBy('sale_payments.payment_method')
            ->get()
            ->map(function ($item) {
                return [
                    'payment_method' => $item->payment_method,
                    'total' => (float) $item->total,
                    'count' => (int) $item->count,
                ];
            });

        // Daily Sales Trend
        $dailySales = $sales->groupBy(function ($sale) {
            return $sale->sale_date->format('Y-m-d');
        })->map(function ($daySales) {
            return [
                'date' => $daySales->first()->sale_date->format('Y-m-d'),
                'total' => (float) $daySales->sum('total_amount'),
                'count' => $daySales->count(),
            ];
        })->values();

        // Calculate gross profit and margin
        $totalRevenue = $totalSales;
        $totalCogs = Transaction::where('farm_id', $farmId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->where('description', 'like', 'COGS for Sale #%')
            ->where('type', 'expense')
            ->sum('amount');
        $grossProfit = $totalRevenue - $totalCogs;
        $marginPercentage = $totalRevenue > 0 ? ($grossProfit / $totalRevenue) * 100 : 0;

        return [
            'summary' => [
                'total_sales' => (float) $totalSales,
                'total_count' => $totalCount,
                'average_transaction' => (float) $avgTransaction,
                'total_revenue' => (float) $totalRevenue,
                'total_cogs' => (float) $totalCogs,
                'gross_profit' => (float) $grossProfit,
                'margin_percentage' => round($marginPercentage, 2),
            ],
            'by_product' => $salesByProduct,
            'by_customer' => $salesByCustomer,
            'by_payment_method' => $salesByPayment,
            'daily_trend' => $dailySales,
        ];
    }

    // ========== FINANCIAL REPORTS ==========
    private function getFinancialReports(int $farmId, Carbon $startDate, Carbon $endDate): array
    {
        $transactions = Transaction::where('farm_id', $farmId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->get();

        $income = $transactions->where('type', 'income')->sum('amount');
        $expenses = $transactions->where('type', 'expense')->sum('amount');
        $profit = $income - $expenses;

        // Expenses by Category
        $expensesByCategory = $transactions->where('type', 'expense')
            ->groupBy('category')
            ->map(function ($group) {
                return [
                    'category' => $group->first()->category ?? 'other',
                    'total' => (float) $group->sum('amount'),
                    'count' => $group->count(),
                ];
            })
            ->sortByDesc('total')
            ->values();

        // Income by Category
        $incomeByCategory = $transactions->where('type', 'income')
            ->groupBy('category')
            ->map(function ($group) {
                return [
                    'category' => $group->first()->category ?? 'other',
                    'total' => (float) $group->sum('amount'),
                    'count' => $group->count(),
                ];
            })
            ->sortByDesc('total')
            ->values();

        // Monthly Trends
        $monthlyTrends = $transactions->groupBy(function ($t) {
            return Carbon::parse($t->transaction_date)->format('Y-m');
        })->map(function ($group) {
            return [
                'month' => Carbon::parse($group->first()->transaction_date)->format('Y-m'),
                'income' => (float) $group->where('type', 'income')->sum('amount'),
                'expenses' => (float) $group->where('type', 'expense')->sum('amount'),
                'profit' => (float) ($group->where('type', 'income')->sum('amount') - $group->where('type', 'expense')->sum('amount')),
            ];
        })->values();

        return [
            'summary' => [
                'total_income' => (float) $income,
                'total_expenses' => (float) $expenses,
                'net_profit' => (float) $profit,
            ],
            'expenses_by_category' => $expensesByCategory,
            'income_by_category' => $incomeByCategory,
            'monthly_trends' => $monthlyTrends,
        ];
    }

    // ========== INVENTORY REPORTS ==========
    private function getInventoryReports(int $farmId): array
    {
        $items = InventoryItem::where('farm_id', $farmId)->get();

        $totalValue = $items->sum(function ($item) {
            return $item->quantity * $item->unit_cost;
        });

        $lowStock = $items->filter(function ($item) {
            return $item->reorder_level > 0 && $item->quantity <= $item->reorder_level;
        })->map(function ($item) {
            return [
                'id' => $item->id,
                'name' => $item->name,
                'sku' => $item->sku,
                'quantity' => (float) $item->quantity,
                'reorder_level' => (float) $item->reorder_level,
                'unit_cost' => (float) $item->unit_cost,
            ];
        })->values();

        $byCategory = $items->groupBy('category')
            ->map(function ($group) {
                return [
                    'category' => $group->first()->category ?? 'uncategorized',
                    'count' => $group->count(),
                    'total_quantity' => (float) $group->sum('quantity'),
                    'total_value' => (float) $group->sum(function ($item) {
                        return $item->quantity * $item->unit_cost;
                    }),
                ];
            })
            ->values();

        return [
            'summary' => [
                'total_items' => $items->count(),
                'total_value' => (float) $totalValue,
                'low_stock_count' => $lowStock->count(),
            ],
            'low_stock_items' => $lowStock,
            'by_category' => $byCategory,
        ];
    }

    // ========== LIVESTOCK REPORTS ==========
    private function getLivestockReports(int $farmId, Carbon $startDate, Carbon $endDate): array
    {
        $production = ProductionRecord::where('farm_id', $farmId)
            ->whereBetween('record_date', [$startDate, $endDate])
            ->get();

        $byType = $production->groupBy('production_type')
            ->map(function ($group) {
                return [
                    'type' => $group->first()->production_type,
                    'total_quantity' => (float) $group->sum('quantity'),
                    'count' => $group->count(),
                ];
            })
            ->values();

        return [
            'summary' => [
                'total_records' => $production->count(),
            ],
            'by_production_type' => $byType,
        ];
    }

    // ========== CROP REPORTS ==========
    private function getCropReports(int $farmId, Carbon $startDate, Carbon $endDate): array
    {
        $yields = YieldRecord::where('farm_id', $farmId)
            ->whereBetween('harvest_date', [$startDate, $endDate])
            ->get();

        $totalYield = $yields->sum('quantity');
        $byCrop = $yields->groupBy('crop_id')
            ->map(function ($group) {
                return [
                    'crop_id' => $group->first()->crop_id,
                    'total_yield' => (float) $group->sum('quantity'),
                    'count' => $group->count(),
                ];
            })
            ->values();

        return [
            'summary' => [
                'total_yield' => (float) $totalYield,
                'total_records' => $yields->count(),
            ],
            'by_crop' => $byCrop,
        ];
    }
}

