<?php

namespace App\Http\Controllers;

use App\Services\LivestockService;
use App\Services\HorticultureService;
use App\Services\FinancialService;
use App\Models\Animal;
use App\Models\Crop;
use App\Models\Transaction;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\InventoryItem;
use App\Models\Customer;
use App\Models\ProductionRecord;
use App\Models\YieldRecord;
use App\Models\AnimalHealthRecord;
use App\Models\AnimalFeedingRecord;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;

class ReportsController extends Controller
{
    public function __construct(
        private LivestockService $livestockService,
        private HorticultureService $horticultureService,
        private FinancialService $financialService
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Reports/Index', [
                'noFarm' => true,
            ]);
        }

        // Get date range (default to last 12 months)
        $startDate = $request->input('start_date', now()->subMonths(12)->startOfMonth()->toDateString());
        $endDate = $request->input('end_date', now()->endOfMonth()->toDateString());
        $startCarbon = Carbon::parse($startDate);
        $endCarbon = Carbon::parse($endDate);

        return Inertia::render('Reports/Index', [
            'salesReports' => $this->getSalesReports($farmId, $startCarbon, $endCarbon),
            'financialReports' => $this->getFinancialReports($farmId, $startCarbon, $endCarbon),
            'inventoryReports' => $this->getInventoryReports($farmId),
            'livestockReports' => $this->getLivestockReports($farmId, $startCarbon, $endCarbon),
            'cropReports' => $this->getCropReports($farmId, $startCarbon, $endCarbon),
            'startDate' => $startDate,
            'endDate' => $endDate,
        ]);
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
        ->get();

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
                    'customer' => $customerSales->first()->customer,
                    'total_sales' => $customerSales->sum('total_amount'),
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
            ->get();

        // Sales by Cashier
        $salesByCashier = $sales->groupBy('cashier_id')
            ->map(function ($cashierSales) {
                return [
                    'cashier' => $cashierSales->first()->cashier,
                    'total_sales' => $cashierSales->sum('total_amount'),
                    'transaction_count' => $cashierSales->count(),
                ];
            })
            ->sortByDesc('total_sales')
            ->values();

        // Sales Margins (Revenue - COGS)
        $totalRevenue = $sales->sum('total_amount');
        $totalCogs = Transaction::where('farm_id', $farmId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->where('description', 'like', 'COGS for Sale #%')
            ->where('type', 'expense')
            ->sum('amount');
        $grossProfit = $totalRevenue - $totalCogs;
        $marginPercentage = $totalRevenue > 0 ? ($grossProfit / $totalRevenue) * 100 : 0;

        // Daily Sales Trend
        $dailySales = $sales->groupBy(function ($sale) {
            return $sale->sale_date->format('Y-m-d');
        })->map(function ($daySales) {
            return [
                'date' => $daySales->first()->sale_date->format('Y-m-d'),
                'total' => $daySales->sum('total_amount'),
                'count' => $daySales->count(),
            ];
        })->values();

        return [
            'summary' => [
                'total_sales' => $totalSales,
                'total_count' => $totalCount,
                'average_transaction' => $avgTransaction,
                'total_revenue' => $totalRevenue,
                'total_cogs' => $totalCogs,
                'gross_profit' => $grossProfit,
                'margin_percentage' => round($marginPercentage, 2),
            ],
            'by_product' => $salesByProduct,
            'by_customer' => $salesByCustomer,
            'by_payment_method' => $salesByPayment,
            'by_cashier' => $salesByCashier,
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
                    'total' => $group->sum('amount'),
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
                    'total' => $group->sum('amount'),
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
                'period' => Carbon::parse($group->first()->transaction_date)->format('M Y'),
                'income' => $group->where('type', 'income')->sum('amount'),
                'expenses' => $group->where('type', 'expense')->sum('amount'),
                'profit' => $group->where('type', 'income')->sum('amount') - $group->where('type', 'expense')->sum('amount'),
            ];
        })->values();

        // Account Balances
        $accountBalances = DB::table('financial_accounts')
            ->where('farm_id', $farmId)
            ->select('account_name', 'account_type', 'currency', 'current_balance')
            ->get();

        return [
            'summary' => [
                'total_income' => $income,
                'total_expenses' => $expenses,
                'net_profit' => $profit,
                'profit_margin' => $income > 0 ? round(($profit / $income) * 100, 2) : 0,
            ],
            'expenses_by_category' => $expensesByCategory,
            'income_by_category' => $incomeByCategory,
            'monthly_trends' => $monthlyTrends,
            'account_balances' => $accountBalances,
        ];
    }

    // ========== INVENTORY REPORTS ==========
    private function getInventoryReports(int $farmId): array
    {
        $items = InventoryItem::where('farm_id', $farmId)->get();

        // Inventory Valuation
        $totalValue = $items->sum(function ($item) {
            return ($item->quantity ?? 0) * ($item->unit_cost ?? 0);
        });

        // Low Stock Items
        $lowStock = $items->filter(function ($item) {
            return $item->minimum_stock_level && $item->quantity <= $item->minimum_stock_level;
        });

        // Out of Stock
        $outOfStock = $items->where('quantity', '<=', 0);

        // Items Sold (from sale_items)
        $itemsSold = SaleItem::whereHas('sale', function ($q) use ($farmId) {
            $q->where('farm_id', $farmId)->where('status', 'completed');
        })
        ->select('inventory_item_id', 'item_name')
        ->selectRaw('SUM(quantity) as total_sold')
        ->selectRaw('SUM(total_price) as total_revenue')
        ->groupBy('inventory_item_id', 'item_name')
        ->orderByDesc('total_sold')
        ->limit(20)
        ->get();

        // Inventory by Category
        $byCategory = $items->groupBy('category')->map(function ($group) {
            return [
                'category' => $group->first()->category ?? 'other',
                'count' => $group->count(),
                'total_quantity' => $group->sum('quantity'),
                'total_value' => $group->sum(function ($item) {
                    return ($item->quantity ?? 0) * ($item->unit_cost ?? 0);
                }),
            ];
        })->values();

        // Expiring Items (within 30 days)
        $expiringSoon = $items->filter(function ($item) {
            return $item->expiry_date && 
                   Carbon::parse($item->expiry_date)->isBetween(now(), now()->addDays(30));
        });

        return [
            'summary' => [
                'total_items' => $items->count(),
                'total_value' => $totalValue,
                'low_stock_count' => $lowStock->count(),
                'out_of_stock_count' => $outOfStock->count(),
                'expiring_soon_count' => $expiringSoon->count(),
            ],
            'low_stock_items' => $lowStock->take(20)->values(),
            'out_of_stock_items' => $outOfStock->take(20)->values(),
            'items_sold' => $itemsSold,
            'by_category' => $byCategory,
            'expiring_soon' => $expiringSoon->take(20)->values(),
        ];
    }

    // ========== LIVESTOCK REPORTS ==========
    private function getLivestockReports(int $farmId, Carbon $startDate, Carbon $endDate): array
    {
        $animals = Animal::where('farm_id', $farmId)->get();

        // Animal Inventory
        $byType = $animals->groupBy('type')->map(fn ($group) => (int) $group->sum('quantity'));
        $byGender = $animals->groupBy('gender')->map(fn ($group) => (int) $group->sum('quantity'));
        $byStatus = $animals->groupBy('status')->map(fn ($group) => (int) $group->sum('quantity'));

        // Health Records
        $healthRecords = AnimalHealthRecord::where('farm_id', $farmId)
            ->whereBetween('record_date', [$startDate, $endDate])
            ->get();

        $healthByStatus = $healthRecords->groupBy('health_status')->map->count();
        $treatments = $healthRecords->where('treatment_given', true)->count();

        // Production Records
        $production = ProductionRecord::where('farm_id', $farmId)
            ->whereBetween('record_date', [$startDate, $endDate])
            ->get();

        $productionByType = $production->groupBy('production_type')->map(function ($group) {
            return [
                'type' => $group->first()->production_type,
                'total_quantity' => $group->sum('quantity'),
                'count' => $group->count(),
            ];
        })->values();

        // Feeding Records
        $feeding = AnimalFeedingRecord::where('farm_id', $farmId)
            ->whereBetween('feeding_date', [$startDate, $endDate])
            ->get();

        $totalFeedCost = $feeding->sum('cost');

        // Weight Tracking
        $weightRecords = DB::table('weight_records')
            ->where('farm_id', $farmId)
            ->whereBetween('weighing_date', [$startDate, $endDate])
            ->selectRaw('AVG(weight) as avg_weight')
            ->selectRaw('MAX(weight) as max_weight')
            ->selectRaw('MIN(weight) as min_weight')
            ->first();

        return [
            'summary' => [
                'total_animals' => (int) $animals->sum('quantity'),
                'by_type' => $byType,
                'by_gender' => $byGender,
                'by_status' => $byStatus,
            ],
            'health' => [
                'total_records' => $healthRecords->count(),
                'by_status' => $healthByStatus,
                'treatments_given' => $treatments,
            ],
            'production' => [
                'total_records' => $production->count(),
                'by_type' => $productionByType,
                'total_quantity' => $production->sum('quantity'),
            ],
            'feeding' => [
                'total_records' => $feeding->count(),
                'total_cost' => $totalFeedCost,
            ],
            'weight' => [
                'avg_weight' => $weightRecords->avg_weight ?? 0,
                'max_weight' => $weightRecords->max_weight ?? 0,
                'min_weight' => $weightRecords->min_weight ?? 0,
            ],
        ];
    }

    // ========== CROP REPORTS ==========
    private function getCropReports(int $farmId, Carbon $startDate, Carbon $endDate): array
    {
        $crops = Crop::where('farm_id', $farmId)->get();

        // Crop Inventory
        $byStatus = $crops->groupBy('status')->map->count();
        $byType = $crops->groupBy('crop_type')->map->count();
        $totalArea = $crops->sum('area');

        // Yield Records
        $yields = YieldRecord::where('farm_id', $farmId)
            ->whereBetween('harvest_date', [$startDate, $endDate])
            ->with('crop')
            ->get();

        $totalYield = $yields->sum('yield_quantity');
        $yieldByCrop = $yields->groupBy('crop_id')->map(function ($group) {
            return [
                'crop' => $group->first()->crop,
                'total_yield' => $group->sum('yield_quantity'),
                'count' => $group->count(),
            ];
        })->sortByDesc('total_yield')->take(20)->values();

        // Irrigation Records
        $irrigation = DB::table('irrigation_records')
            ->where('farm_id', $farmId)
            ->whereBetween('irrigation_date', [$startDate, $endDate])
            ->selectRaw('SUM(water_amount) as total_water')
            ->selectRaw('COUNT(*) as total_irrigations')
            ->selectRaw('AVG(water_amount) as avg_water')
            ->first();

        // Pest & Disease Records
        $pestDisease = DB::table('pest_disease_records')
            ->where('farm_id', $farmId)
            ->whereBetween('record_date', [$startDate, $endDate])
            ->selectRaw('COUNT(*) as total_incidents')
            ->selectRaw("COUNT(CASE WHEN status = 'treated' THEN 1 END) as treated_cases")
            ->selectRaw("COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved_cases")
            ->first();

        // Soil Health Records
        $soilHealth = DB::table('soil_health_records')
            ->where('farm_id', $farmId)
            ->whereBetween('record_date', [$startDate, $endDate])
            ->selectRaw('COUNT(*) as total_tests')
            ->selectRaw('AVG(ph_level) as avg_ph')
            ->selectRaw('AVG(nitrogen) as avg_nitrogen')
            ->selectRaw('AVG(phosphorus) as avg_phosphorus')
            ->selectRaw('AVG(potassium) as avg_potassium')
            ->first();

        return [
            'summary' => [
                'total_crops' => $crops->count(),
                'total_area' => $totalArea,
                'by_status' => $byStatus,
                'by_type' => $byType,
            ],
            'yield' => [
                'total_yield' => $totalYield,
                'total_records' => $yields->count(),
                'by_crop' => $yieldByCrop,
            ],
            'irrigation' => [
                'total_water' => $irrigation->total_water ?? 0,
                'total_irrigations' => $irrigation->total_irrigations ?? 0,
                'avg_water' => $irrigation->avg_water ?? 0,
            ],
            'pest_disease' => [
                'total_incidents' => $pestDisease->total_incidents ?? 0,
                'treated_cases' => $pestDisease->treated_cases ?? 0,
                'resolved_cases' => $pestDisease->resolved_cases ?? 0,
            ],
            'soil_health' => [
                'total_tests' => $soilHealth->total_tests ?? 0,
                'avg_ph' => round($soilHealth->avg_ph ?? 0, 2),
                'avg_nitrogen' => round($soilHealth->avg_nitrogen ?? 0, 2),
            ],
        ];
    }

    // Legacy methods for backward compatibility
    private function getLivestockTrends(int $farmId, string $startDate, string $endDate): array
    {
        $animals = Animal::where('farm_id', $farmId)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->get()
            ->groupBy(function ($animal) {
                return Carbon::parse($animal->created_at)->format('Y-m');
            })
            ->map->count();

        return [
            'labels' => $animals->keys()->toArray(),
            'data' => $animals->values()->toArray(),
        ];
    }

    private function getCropTrends(int $farmId, string $startDate, string $endDate): array
    {
        $crops = Crop::where('farm_id', $farmId)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->get()
            ->groupBy(function ($crop) {
                return Carbon::parse($crop->created_at)->format('Y-m');
            })
            ->map->count();

        return [
            'labels' => $crops->keys()->toArray(),
            'data' => $crops->values()->toArray(),
        ];
    }

    private function getFinancialTrends(int $farmId, string $startDate, string $endDate): array
    {
        $transactions = Transaction::where('farm_id', $farmId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->get()
            ->groupBy(function ($transaction) {
                return Carbon::parse($transaction->transaction_date)->format('Y-m');
            });

        $income = $transactions->map(function ($group) {
            return $group->where('type', 'income')->sum('amount');
        });

        $expenses = $transactions->map(function ($group) {
            return $group->where('type', 'expense')->sum('amount');
        });

        return [
            'labels' => $income->keys()->toArray(),
            'income' => $income->values()->toArray(),
            'expenses' => $expenses->values()->toArray(),
        ];
    }

    private function getProductionData(int $farmId, string $startDate, string $endDate): array
    {
        $production = ProductionRecord::where('farm_id', $farmId)
            ->whereBetween('record_date', [$startDate, $endDate])
            ->get()
            ->groupBy('production_type')
            ->map(function ($group) {
                return $group->sum('quantity');
            });

        return [
            'milk' => $production->get('milk', 0),
            'eggs' => $production->get('eggs', 0),
            'meat' => $production->get('meat', 0),
            'crops' => $production->get('crops', 0),
        ];
    }

    // ========== EXPORT METHODS ==========
    public function export(Request $request, string $type)
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('reports.index')->with('error', 'Please select a farm first.');
        }

        $startDate = $request->input('start_date', now()->subMonths(12)->startOfMonth()->toDateString());
        $endDate = $request->input('end_date', now()->endOfMonth()->toDateString());
        $startCarbon = Carbon::parse($startDate);
        $endCarbon = Carbon::parse($endDate);

        $filename = match($type) {
            'sales' => "sales_report_{$startDate}_to_{$endDate}.csv",
            'financial' => "financial_report_{$startDate}_to_{$endDate}.csv",
            'inventory' => "inventory_report_" . now()->format('Y-m-d') . ".csv",
            'livestock' => "livestock_report_{$startDate}_to_{$endDate}.csv",
            'crops' => "crops_report_{$startDate}_to_{$endDate}.csv",
            default => "report_{$startDate}_to_{$endDate}.csv",
        };

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = match($type) {
            'sales' => fn() => $this->exportSales($farmId, $startCarbon, $endCarbon),
            'financial' => fn() => $this->exportFinancial($farmId, $startCarbon, $endCarbon),
            'inventory' => fn() => $this->exportInventory($farmId),
            'livestock' => fn() => $this->exportLivestock($farmId, $startCarbon, $endCarbon),
            'crops' => fn() => $this->exportCrops($farmId, $startCarbon, $endCarbon),
            default => fn() => $this->exportSales($farmId, $startCarbon, $endCarbon),
        };

        return response()->stream($callback, 200, $headers);
    }

    private function exportSales(int $farmId, Carbon $startDate, Carbon $endDate)
    {
        $handle = fopen('php://output', 'w');
        
        // Header
        fputcsv($handle, ['Sales Report', "Period: {$startDate->format('Y-m-d')} to {$endDate->format('Y-m-d')}"]);
        fputcsv($handle, []);

        // Summary
        $reports = $this->getSalesReports($farmId, $startDate, $endDate);
        fputcsv($handle, ['Summary']);
        fputcsv($handle, ['Total Sales', '$' . number_format($reports['summary']['total_sales'], 2)]);
        fputcsv($handle, ['Total Transactions', $reports['summary']['total_count']]);
        fputcsv($handle, ['Gross Profit', '$' . number_format($reports['summary']['gross_profit'], 2)]);
        fputcsv($handle, ['Profit Margin', $reports['summary']['margin_percentage'] . '%']);
        fputcsv($handle, []);

        // Top Products
        fputcsv($handle, ['Top Selling Products']);
        fputcsv($handle, ['Product', 'Quantity Sold', 'Total Revenue']);
        foreach ($reports['by_product'] as $item) {
            fputcsv($handle, [$item->item_name, $item->total_quantity, '$' . number_format($item->total_revenue, 2)]);
        }
        fputcsv($handle, []);

        // Top Customers
        fputcsv($handle, ['Top Customers']);
        fputcsv($handle, ['Customer', 'Total Spent', 'Transactions']);
        foreach ($reports['by_customer'] as $item) {
            fputcsv($handle, [$item['customer']->name ?? 'Walk-in', '$' . number_format($item['total_sales'], 2), $item['transaction_count']]);
        }

        fclose($handle);
    }

    private function exportFinancial(int $farmId, Carbon $startDate, Carbon $endDate)
    {
        $handle = fopen('php://output', 'w');
        
        fputcsv($handle, ['Financial Report', "Period: {$startDate->format('Y-m-d')} to {$endDate->format('Y-m-d')}"]);
        fputcsv($handle, []);

        $reports = $this->getFinancialReports($farmId, $startDate, $endDate);
        fputcsv($handle, ['Summary']);
        fputcsv($handle, ['Total Income', '$' . number_format($reports['summary']['total_income'], 2)]);
        fputcsv($handle, ['Total Expenses', '$' . number_format($reports['summary']['total_expenses'], 2)]);
        fputcsv($handle, ['Net Profit', '$' . number_format($reports['summary']['net_profit'], 2)]);
        fputcsv($handle, ['Profit Margin', $reports['summary']['profit_margin'] . '%']);
        fputcsv($handle, []);

        fputcsv($handle, ['Expenses by Category']);
        fputcsv($handle, ['Category', 'Total', 'Count']);
        foreach ($reports['expenses_by_category'] as $item) {
            fputcsv($handle, [$item['category'], '$' . number_format($item['total'], 2), $item['count']]);
        }

        fclose($handle);
    }

    private function exportInventory(int $farmId)
    {
        $handle = fopen('php://output', 'w');
        
        fputcsv($handle, ['Inventory Report', 'Generated: ' . now()->format('Y-m-d H:i:s')]);
        fputcsv($handle, []);

        $reports = $this->getInventoryReports($farmId);
        fputcsv($handle, ['Summary']);
        fputcsv($handle, ['Total Items', $reports['summary']['total_items']]);
        fputcsv($handle, ['Total Value', '$' . number_format($reports['summary']['total_value'], 2)]);
        fputcsv($handle, ['Low Stock Items', $reports['summary']['low_stock_count']]);
        fputcsv($handle, ['Out of Stock', $reports['summary']['out_of_stock_count']]);
        fputcsv($handle, []);

        fputcsv($handle, ['Low Stock Items']);
        fputcsv($handle, ['Item', 'Current Stock', 'Minimum Level']);
        foreach ($reports['low_stock_items'] as $item) {
            fputcsv($handle, [$item->name, $item->quantity, $item->minimum_stock_level ?? 'N/A']);
        }

        fclose($handle);
    }

    private function exportLivestock(int $farmId, Carbon $startDate, Carbon $endDate)
    {
        $handle = fopen('php://output', 'w');
        
        fputcsv($handle, ['Livestock Report', "Period: {$startDate->format('Y-m-d')} to {$endDate->format('Y-m-d')}"]);
        fputcsv($handle, []);

        $reports = $this->getLivestockReports($farmId, $startDate, $endDate);
        fputcsv($handle, ['Summary']);
        fputcsv($handle, ['Total Animals', $reports['summary']['total_animals']]);
        fputcsv($handle, ['Health Records', $reports['health']['total_records']]);
        fputcsv($handle, ['Production Records', $reports['production']['total_records']]);
        fputcsv($handle, ['Total Feed Cost', '$' . number_format($reports['feeding']['total_cost'], 2)]);
        fputcsv($handle, []);

        fputcsv($handle, ['Production by Type']);
        fputcsv($handle, ['Type', 'Total Quantity', 'Records']);
        foreach ($reports['production']['by_type'] as $item) {
            fputcsv($handle, [$item['type'], $item['total_quantity'], $item['count']]);
        }

        fclose($handle);
    }

    private function exportCrops(int $farmId, Carbon $startDate, Carbon $endDate)
    {
        $handle = fopen('php://output', 'w');
        
        fputcsv($handle, ['Crops Report', "Period: {$startDate->format('Y-m-d')} to {$endDate->format('Y-m-d')}"]);
        fputcsv($handle, []);

        $reports = $this->getCropReports($farmId, $startDate, $endDate);
        fputcsv($handle, ['Summary']);
        fputcsv($handle, ['Total Crops', $reports['summary']['total_crops']]);
        fputcsv($handle, ['Total Area', $reports['summary']['total_area'] . ' ha']);
        fputcsv($handle, ['Total Yield', $reports['yield']['total_yield']]);
        fputcsv($handle, ['Total Water Used', $reports['irrigation']['total_water'] . ' L']);
        fputcsv($handle, []);

        fputcsv($handle, ['Yield by Crop']);
        fputcsv($handle, ['Crop', 'Total Yield', 'Harvests']);
        foreach ($reports['yield']['by_crop'] as $item) {
            fputcsv($handle, [$item['crop']->name ?? 'Unknown', $item['total_yield'], $item['count']]);
        }

        fclose($handle);
    }
}
