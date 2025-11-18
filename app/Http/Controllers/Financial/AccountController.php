<?php

namespace App\Http\Controllers\Financial;

use App\Http\Controllers\Controller;
use App\Models\FinancialAccount;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Financial/Accounts/Index', [
                'noFarm' => true,
                'accounts' => [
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
        
        $accountsQuery = FinancialAccount::where('farm_id', $farmId);

        $accounts = (clone $accountsQuery)
            ->latest()
            ->paginate(15);

        $summary = $this->buildSummary($farmId, clone $accountsQuery);
        
        // Calculate additional stats
        $stats = [
            'total_accounts' => $summary['total_accounts'],
            'active_accounts' => $summary['active_accounts'],
            'sales_revenue' => $summary['sales_revenue'],
            'inventory_value' => $summary['inventory_value'],
            'cogs' => $summary['cogs'],
            'by_type' => FinancialAccount::where('farm_id', $farmId)
                ->selectRaw('account_type, count(*) as count')
                ->groupBy('account_type')
                ->pluck('count', 'account_type')
                ->toArray(),
        ];

        return Inertia::render('Financial/Accounts/Index', [
            'accounts' => $accounts,
            'summary' => $summary,
            'stats' => $stats,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Financial/Accounts/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'account_name' => 'required|string|max:255',
            'account_type' => 'required|in:bank,cash,credit,investment,other',
            'account_number' => 'nullable|string|max:255',
            'bank_name' => 'nullable|string|max:255',
            'currency' => 'required|string|size:3',
            'opening_balance' => 'nullable|numeric',
            'is_active' => 'boolean',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['current_balance'] = $validated['opening_balance'] ?? 0;
        $validated['is_active'] = $validated['is_active'] ?? true;
        $account = FinancialAccount::create($validated);

        event(new DataUpdated($farmId, 'financial_account', ['id' => $account->id]));

        return redirect()->route('accounts.show', $account->id)
            ->with('success', 'Financial account created successfully.');
    }

    public function show(FinancialAccount $account): Response
    {
        $account->load('transactions');

        return Inertia::render('Financial/Accounts/Show', [
            'account' => $account,
        ]);
    }

    public function edit(FinancialAccount $account): Response
    {
        return Inertia::render('Financial/Accounts/Edit', [
            'account' => $account,
        ]);
    }

    public function update(Request $request, FinancialAccount $account)
    {
        $validated = $request->validate([
            'account_name' => 'required|string|max:255',
            'account_type' => 'required|in:bank,cash,credit,investment,other',
            'account_number' => 'nullable|string|max:255',
            'bank_name' => 'nullable|string|max:255',
            'currency' => 'required|string|size:3',
            'opening_balance' => 'nullable|numeric',
            'is_active' => 'boolean',
            'notes' => 'nullable|string',
        ]);

        $account->update($validated);

        event(new DataUpdated($account->farm_id, 'financial_account', ['id' => $account->id]));

        return redirect()->route('accounts.show', $account->id)
            ->with('success', 'Financial account updated successfully.');
    }

    public function destroy(FinancialAccount $account)
    {
        $account->delete();

        return redirect()->route('accounts.index')
            ->with('success', 'Financial account deleted successfully.');
    }
    private function buildSummary(int $farmId, $accountsQuery): array
    {
        $snapshot = FinancialAccount::where('farm_id', $farmId)
            ->whereIn('account_name', ['Sales Revenue', 'Inventory', 'Cost of Goods Sold'])
            ->get()
            ->keyBy('account_name');

        return [
            'total_accounts' => (clone $accountsQuery)->count(),
            'active_accounts' => (clone $accountsQuery)->where('is_active', true)->count(),
            'sales_revenue' => $snapshot->get('Sales Revenue')->current_balance ?? 0,
            'inventory_value' => $snapshot->get('Inventory')->current_balance ?? 0,
            'cogs' => $snapshot->get('Cost of Goods Sold')->current_balance ?? 0,
        ];
    }
}
