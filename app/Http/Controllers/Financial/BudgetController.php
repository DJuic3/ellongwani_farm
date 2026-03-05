<?php

namespace App\Http\Controllers\Financial;

use App\Http\Controllers\Controller;
use App\Models\Budget;
use App\Models\Currency;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BudgetController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Financial/Budgets/Index', [
                'noFarm' => true,
                'budgets' => [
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
        
        $budgets = Budget::where('farm_id', $farmId)
            ->latest('fiscal_year')
            ->paginate(15);

        $currencyRates = Currency::where('is_active', true)
            ->pluck('rate_to_usd', 'code')
            ->mapWithKeys(function ($rate, $code) {
                return [strtoupper((string) $code) => (float) $rate];
            })
            ->toArray();

        $currencyRates['USD'] = $currencyRates['USD'] ?? 1.0;

        $allBudgets = Budget::where('farm_id', $farmId)
            ->get(['total_budget', 'spent_amount', 'currency']);

        $totalBudgetedUsd = 0.0;
        $totalSpentUsd = 0.0;

        foreach ($allBudgets as $budgetRow) {
            $currencyCode = strtoupper((string) $budgetRow->currency);
            $rate = (float) ($currencyRates[$currencyCode] ?? 1.0);
            $safeRate = $rate > 0 ? $rate : 1.0;

            $totalBudgetedUsd += ((float) $budgetRow->total_budget) / $safeRate;
            $totalSpentUsd += ((float) $budgetRow->spent_amount) / $safeRate;
        }

        $byCurrency = Budget::where('farm_id', $farmId)
            ->selectRaw('currency, COUNT(*) as budgets_count, COALESCE(SUM(total_budget), 0) as total_budgeted, COALESCE(SUM(spent_amount), 0) as total_spent')
            ->groupBy('currency')
            ->orderBy('currency')
            ->get()
            ->map(function ($row) use ($currencyRates) {
                $currencyCode = strtoupper((string) $row->currency);
                $rate = (float) ($currencyRates[$currencyCode] ?? 1.0);
                $safeRate = $rate > 0 ? $rate : 1.0;
                $totalBudgeted = (float) $row->total_budgeted;
                $totalSpent = (float) $row->total_spent;

                return [
                    'currency' => $currencyCode,
                    'budgets_count' => (int) $row->budgets_count,
                    'rate_to_usd' => $safeRate,
                    'total_budgeted' => $totalBudgeted,
                    'total_spent' => $totalSpent,
                    'total_budgeted_usd' => $totalBudgeted / $safeRate,
                    'total_spent_usd' => $totalSpent / $safeRate,
                ];
            })
            ->values()
            ->toArray();

        // Calculate stats
        $stats = [
            'total_budgets' => Budget::where('farm_id', $farmId)->count(),
            'active_budgets' => Budget::where('farm_id', $farmId)
                ->where('status', 'active')
                ->count(),
            'total_budgeted' => Budget::where('farm_id', $farmId)->sum('total_budget'),
            'total_spent' => Budget::where('farm_id', $farmId)->sum('spent_amount'),
            'total_budgeted_usd' => round($totalBudgetedUsd, 2),
            'total_spent_usd' => round($totalSpentUsd, 2),
            'by_status' => Budget::where('farm_id', $farmId)
                ->selectRaw('status, count(*) as count')
                ->groupBy('status')
                ->pluck('count', 'status')
                ->toArray(),
            'by_currency' => $byCurrency,
        ];

        return Inertia::render('Financial/Budgets/Index', [
            'budgets' => $budgets,
            'stats' => $stats,
            'currencyRates' => $currencyRates,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Financial/Budgets/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'fiscal_year' => 'required|integer|min:2000|max:2100',
            'period' => 'required|in:monthly,quarterly,yearly',
            'total_budget' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'status' => 'required|in:draft,active,completed,cancelled',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['spent_amount'] = 0;
        $budget = Budget::create($validated);

        event(new DataUpdated($farmId, 'budget', ['id' => $budget->id]));

        return redirect()->route('budgets.show', $budget->id)
            ->with('success', 'Budget created successfully.');
    }

    public function show(Budget $budget): Response
    {
        return Inertia::render('Financial/Budgets/Show', [
            'budget' => $budget,
        ]);
    }

    public function edit(Budget $budget): Response
    {
        return Inertia::render('Financial/Budgets/Edit', [
            'budget' => $budget,
        ]);
    }

    public function update(Request $request, Budget $budget)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'fiscal_year' => 'required|integer|min:2000|max:2100',
            'period' => 'required|in:monthly,quarterly,yearly',
            'total_budget' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'status' => 'required|in:draft,active,completed,cancelled',
            'notes' => 'nullable|string',
        ]);

        $budget->update($validated);

        event(new DataUpdated($budget->farm_id, 'budget', ['id' => $budget->id]));

        return redirect()->route('budgets.show', $budget->id)
            ->with('success', 'Budget updated successfully.');
    }

    public function destroy(Budget $budget)
    {
        $budget->delete();

        return redirect()->route('budgets.index')
            ->with('success', 'Budget deleted successfully.');
    }
}
