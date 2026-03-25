<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Models\InventoryItem;
use App\Events\DataUpdated;
use App\Models\SaleItem;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class InventoryController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Inventory/Index', [
                'noFarm' => true,
                'inventory' => [
                    'data' => [],
                    'current_page' => 1,
                    'first_page_url' => null,
                    'from' => null,
                    'last_page' => 1,
                    'last_page_url' => null,
                    'links' => [],
                    'next_page_url' => null,
                    'path' => request()->url(),
                    'per_page' => 15,
                    'prev_page_url' => null,
                    'to' => null,
                    'total' => 0,
                ],
            ]);
        }
        
        $filters = $request->only(['name', 'category', 'storage_location', 'status']);

        $baseQuery = InventoryItem::where('farm_id', $farmId);
        $itemsQuery = $this->applyInventoryFilters(clone $baseQuery, $filters);

        $inventory = (clone $itemsQuery)
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $stats = $this->buildInventoryStats($baseQuery, $farmId);

        $categories = (clone $baseQuery)
            ->whereNotNull('category')
            ->distinct()
            ->orderBy('category')
            ->pluck('category')
            ->filter()
            ->values();

        $storageLocations = (clone $baseQuery)
            ->whereNotNull('storage_location')
            ->distinct()
            ->orderBy('storage_location')
            ->pluck('storage_location')
            ->filter()
            ->values();

        $statusOptions = [
            ['value' => 'in_stock', 'label' => 'In Stock'],
            ['value' => 'low_stock', 'label' => 'Low Stock'],
            ['value' => 'out_of_stock', 'label' => 'Out of Stock'],
        ];

        return Inertia::render('Inventory/Index', [
            'inventory' => $inventory,
            'stats' => $stats,
            'filters' => $filters,
            'categories' => $categories,
            'storageLocations' => $storageLocations,
            'statusOptions' => $statusOptions,
        ]);
    }

    private function applyInventoryFilters(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['name'] ?? null, function (Builder $q, string $value) {
                $q->where('name', 'like', '%' . $value . '%');
            })
            ->when($filters['category'] ?? null, function (Builder $q, string $value) {
                $q->where('category', $value);
            })
            ->when($filters['storage_location'] ?? null, function (Builder $q, string $value) {
                $q->where('storage_location', $value);
            })
            ->when($filters['status'] ?? null, function (Builder $q, string $value) {
                if ($value === 'low_stock') {
                    $q->whereNotNull('minimum_stock_level')
                        ->whereColumn('quantity', '<=', 'minimum_stock_level');
                } elseif ($value === 'out_of_stock') {
                    $q->where('quantity', '<=', 0);
                } elseif ($value === 'in_stock') {
                    $q->where('quantity', '>', 0)
                        ->where(function (Builder $inner) {
                            $inner->whereNull('minimum_stock_level')
                                ->orWhereColumn('quantity', '>', 'minimum_stock_level');
                        });
                }
            });
    }

    private function buildInventoryStats(Builder $query, int $farmId): array
    {
        $baseQuery = clone $query;

        $totalItems = (clone $baseQuery)->count();
        $totalQuantity = (clone $baseQuery)->sum('quantity');
        $lowStock = (clone $baseQuery)
            ->whereNotNull('minimum_stock_level')
            ->whereColumn('quantity', '<=', 'minimum_stock_level')
            ->count();
        $outOfStock = (clone $baseQuery)
            ->where('quantity', '<=', 0)
            ->count();
        $expiringSoon = (clone $baseQuery)
            ->whereNotNull('expiry_date')
            ->whereDate('expiry_date', '<=', now()->addDays(30))
            ->count();

        $categories = (clone $baseQuery)
            ->select('category', DB::raw('COUNT(*) as count'))
            ->groupBy('category')
            ->orderByDesc('count')
            ->get()
            ->map(fn ($row) => [
                'category' => $row->category,
                'count' => (int) $row->count,
            ]);

        $totalValue = (clone $baseQuery)
            ->select('currency', DB::raw('SUM(quantity * COALESCE(unit_cost, 0)) as total'))
            ->groupBy('currency')
            ->get()
            ->map(fn ($row) => [
                'currency' => $row->currency,
                'total' => (float) $row->total,
            ]);

        $soldQuantity = SaleItem::whereHas('sale', function ($q) use ($farmId) {
            $q->where('farm_id', $farmId);
        })->sum('quantity');

        $soldValue = SaleItem::join('sales', 'sale_items.sale_id', '=', 'sales.id')
            ->where('sales.farm_id', $farmId)
            ->select('sales.currency', DB::raw('SUM(sale_items.total_price) as total'))
            ->groupBy('sales.currency')
            ->get()
            ->map(fn ($row) => [
                'currency' => $row->currency,
                'total' => (float) $row->total,
            ]);

        return [
            'total_items' => $totalItems,
            'total_quantity' => $totalQuantity,
            'low_stock_items' => $lowStock,
            'out_of_stock' => $outOfStock,
            'expiring_soon' => $expiringSoon,
            'categories' => $categories,
            'total_value' => $totalValue,
            'sold_quantity' => (float) $soldQuantity,
            'sold_value' => $soldValue,
        ];
    }

    public function create(): Response
    {
        return Inertia::render('Inventory/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category' => 'required|in:feed,fertilizer,seed,pesticide,equipment,supplies,eggs,other',
            'unit' => 'required|string|max:20',
            'quantity' => 'required|numeric|min:0',
            'total_eggs_collected' => 'nullable|numeric|min:0',
            'breakages' => 'nullable|numeric|min:0',
            'production' => 'nullable|numeric|min:0',
            'laying_percentage' => 'nullable|numeric|min:0|max:100',
            'minimum_stock_level' => 'nullable|numeric|min:0',
            'unit_cost' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'supplier' => 'nullable|string|max:255',
            'storage_location' => 'nullable|string|max:255',
            'expiry_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $inventory = InventoryItem::create($validated);

        event(new DataUpdated($farmId, 'inventory', ['id' => $inventory->id]));

        return redirect()->route('inventory.show', $inventory->id)
            ->with('success', 'Inventory item created successfully.');
    }

    public function show(InventoryItem $inventory): Response
    {
        $inventory->loadMissing(['farm']);

        $initialStock = DB::table('inventory_items')
            ->where('id', $inventory->id)
            ->value('quantity');

        $saleHistory = SaleItem::with(['sale.customer', 'sale.farm'])
            ->where('inventory_item_id', $inventory->id)
            ->latest('created_at')
            ->take(10)
            ->get()
            ->map(function (SaleItem $item) {
                return [
                    'id' => $item->id,
                    'sale_number' => $item->sale->sale_number,
                    'customer' => $item->sale->customer?->name ?? 'Walk-in',
                    'farm' => $item->sale->farm?->name,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'total_price' => $item->total_price,
                    'sale_date' => $item->sale->sale_date,
                ];
            });

        $soldTotal = SaleItem::where('inventory_item_id', $inventory->id)
            ->sum('quantity');

        $initialQuantity = $inventory->quantity + $soldTotal;

        return Inertia::render('Inventory/Show', [
            'inventory' => $inventory,
            'history' => $saleHistory,
            'summary' => [
                'initial_stock' => $initialQuantity,
                'current_stock' => $inventory->quantity,
                'total_sold' => $soldTotal,
            ],
        ]);
    }

    public function edit(InventoryItem $inventory): Response
    {
        return Inertia::render('Inventory/Edit', [
            'inventory' => $inventory,
        ]);
    }

    public function update(Request $request, InventoryItem $inventory)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category' => 'required|in:feed,fertilizer,seed,pesticide,equipment,supplies,eggs,other',
            'unit' => 'required|string|max:20',
            'quantity' => 'required|numeric|min:0',
            'total_eggs_collected' => 'nullable|numeric|min:0',
            'breakages' => 'nullable|numeric|min:0',
            'production' => 'nullable|numeric|min:0',
            'laying_percentage' => 'nullable|numeric|min:0|max:100',
            'minimum_stock_level' => 'nullable|numeric|min:0',
            'unit_cost' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'supplier' => 'nullable|string|max:255',
            'storage_location' => 'nullable|string|max:255',
            'expiry_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $inventory->update($validated);

        event(new DataUpdated($inventory->farm_id, 'inventory', ['id' => $inventory->id]));

        return redirect()->route('inventory.show', $inventory->id)
            ->with('success', 'Inventory item updated successfully.');
    }

    public function destroy(InventoryItem $inventory)
    {
        $inventory->delete();

        return redirect()->route('inventory.index')
            ->with('success', 'Inventory item deleted successfully.');
    }
}
