<?php

namespace App\Http\Controllers\Farm;

use App\Http\Controllers\Controller;
use App\Models\Animal;
use App\Models\Customer;
use App\Models\Farm;
use App\Models\InventoryItem;
use App\Models\Sale;
use App\Models\Staff;
use App\Models\Supplier;
use App\Models\Transaction;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class FarmController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        if (!$user) {
            abort(401);
        }

        $farms = $user->farms()
            ->withPivot(['is_active'])
            ->orderBy('name')
            ->get([
                'farms.id',
                'farms.name',
                'farms.email',
                'farms.phone',
                'farms.city',
                'farms.country',
                'farms.timezone',
                'farms.currency',
                'farms.unit_system',
                'farms.is_active',
            ]);

        return Inertia::render('Farm/Index', [
            'farms' => $farms,
            'currentFarmId' => $user->current_farm_id,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Farm/Create');
    }

    public function show(Request $request, Farm $farm): Response
    {
        $user = $request->user();
        if (!$user) {
            abort(401);
        }

        $this->ensureUserHasFarmAccess($user->id, $farm);

        $salesTotal = (float) Sale::where('farm_id', $farm->id)
            ->where('status', 'completed')
            ->sum('total_amount');

        $salesThisMonth = (float) Sale::where('farm_id', $farm->id)
            ->where('status', 'completed')
            ->whereBetween('sale_date', [now()->startOfMonth(), now()->endOfMonth()])
            ->sum('total_amount');

        $totalAnimals = (int) Animal::where('farm_id', $farm->id)->sum('quantity');

        $inventoryValue = (float) InventoryItem::where('farm_id', $farm->id)
            ->selectRaw('COALESCE(SUM(quantity * unit_cost), 0) as total')
            ->value('total');

        $lowStockCount = (int) InventoryItem::where('farm_id', $farm->id)
            ->whereNotNull('minimum_stock_level')
            ->whereColumn('quantity', '<=', 'minimum_stock_level')
            ->count();

        $incomeTotal = (float) Transaction::where('farm_id', $farm->id)
            ->where('type', 'income')
            ->sum('amount');

        $expenseTotal = (float) Transaction::where('farm_id', $farm->id)
            ->where('type', 'expense')
            ->sum('amount');

        $recentSales = Sale::where('farm_id', $farm->id)
            ->latest('sale_date')
            ->limit(5)
            ->get(['id', 'sale_number', 'sale_date', 'total_amount', 'status']);

        $salesByType = Animal::where('farm_id', $farm->id)
            ->select('type', DB::raw('SUM(quantity) as count'))
            ->groupBy('type')
            ->orderByDesc('count')
            ->get();

        return Inertia::render('Farm/Show', [
            'farm' => $farm->only([
                'id',
                'name',
                'email',
                'phone',
                'address',
                'city',
                'country',
                'timezone',
                'currency',
                'unit_system',
                'is_active',
            ]),
            'stats' => [
                'sales_total' => $salesTotal,
                'sales_this_month' => $salesThisMonth,
                'inventory_value' => $inventoryValue,
                'low_stock_count' => $lowStockCount,
                'animals_total' => $totalAnimals,
                'staff_count' => Staff::where('farm_id', $farm->id)->count(),
                'customers_count' => Customer::where('farm_id', $farm->id)->count(),
                'suppliers_count' => Supplier::where('farm_id', $farm->id)->count(),
                'income_total' => $incomeTotal,
                'expense_total' => $expenseTotal,
                'net_total' => $incomeTotal - $expenseTotal,
            ],
            'animalBreakdown' => $salesByType,
            'recentSales' => $recentSales,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'country' => ['nullable', 'string', 'max:100'],
            'timezone' => ['required', 'string', 'max:100'],
            'currency' => ['required', 'string', 'size:3'],
            'unit_system' => ['required', 'in:metric,imperial'],
        ]);

        $user = $request->user();
        if (!$user) {
            abort(401);
        }

        $farm = Farm::create([
            ...$data,
            'currency' => strtoupper($data['currency']),
            'is_active' => true,
        ]);

        $user->farms()->syncWithoutDetaching([
            $farm->id => [
                'is_active' => true,
                'permissions' => null,
            ],
        ]);

        $user->forceFill(['current_farm_id' => $farm->id])->save();

        return redirect()->route('dashboard')->with('success', 'Farm created successfully.');
    }

    public function edit(Request $request, Farm $farm): Response
    {
        $user = $request->user();
        if (!$user) {
            abort(401);
        }

        $this->ensureUserHasFarmAccess($user->id, $farm);

        return Inertia::render('Farm/Edit', [
            'farm' => $farm,
        ]);
    }

    public function update(Request $request, Farm $farm): RedirectResponse
    {
        $user = $request->user();
        if (!$user) {
            abort(401);
        }

        $this->ensureUserHasFarmAccess($user->id, $farm);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'country' => ['nullable', 'string', 'max:100'],
            'timezone' => ['required', 'string', 'max:100'],
            'currency' => ['required', 'string', 'size:3'],
            'unit_system' => ['required', 'in:metric,imperial'],
            'is_active' => ['required', 'boolean'],
        ]);

        $farm->update([
            ...$data,
            'currency' => strtoupper($data['currency']),
        ]);

        return redirect()->route('farms.index')->with('success', 'Farm updated successfully.');
    }

    private function ensureUserHasFarmAccess(int $userId, Farm $farm): void
    {
        $hasAccess = $farm->users()
            ->where('users.id', $userId)
            ->exists();

        if (!$hasAccess) {
            abort(403, 'You do not have access to this farm.');
        }
    }
}

