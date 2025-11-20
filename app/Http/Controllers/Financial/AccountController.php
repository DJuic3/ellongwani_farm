<?php

namespace App\Http\Controllers\Financial;

use App\Http\Controllers\Controller;
use App\Models\FinancialAccount;
use App\Models\InventoryItem;
use App\Models\Sale;
use App\Models\Transaction;
use App\Models\Farm;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Collection;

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
        
        $this->ensureSystemAccounts($farmId);
        $accountBalances = $this->calculateAccountBalances($farmId);

        $accountsQuery = FinancialAccount::where('farm_id', $farmId)
            ->orderBy('account_type')
            ->orderBy('account_name');

        $summary = $this->buildSummary($farmId, clone $accountsQuery, $accountBalances);

        $accounts = (clone $accountsQuery)
            ->paginate(15)
            ->through(function ($account) use ($accountBalances, $summary) {
                $account->calculated_balance = match ($account->account_name) {
                    'Sales Revenue' => $summary['sales_revenue'],
                    'Inventory' => $summary['inventory_value'],
                    'Cost of Goods Sold' => $summary['cogs'],
                    default => $accountBalances[$account->id] ?? (float) $account->current_balance,
                };

                return $account;
            });
        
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
        $account->load(['transactions' => function ($query) {
            $query->latest('transaction_date')->latest('created_at')->limit(50);
        }]);

        $runningBalance = $this->calculateAccountBalances($account->farm_id)[$account->id] ?? $account->current_balance;

        $transactions = Transaction::where('financial_account_id', $account->id)
            ->orderByDesc('transaction_date')
            ->orderByDesc('created_at')
            ->paginate(25);

        $this->attachSaleReferences($transactions, $account->farm_id);

        $inventorySummary = null;

        if ($account->account_name === 'Inventory') {
            $currentInventoryValue = InventoryItem::where('farm_id', $account->farm_id)
                ->selectRaw('SUM(quantity * unit_cost) as total_value')
                ->value('total_value') ?? 0;

            $removedValue = Transaction::where('financial_account_id', $account->id)
                ->where('type', 'expense')
                ->sum('amount');

            $inventorySummary = [
                'initial' => (float) ($currentInventoryValue + $removedValue),
                'removed' => (float) $removedValue,
                'balance' => (float) $currentInventoryValue,
                'currency' => $account->currency,
            ];
        }

        return Inertia::render('Financial/Accounts/Show', [
            'account' => $account,
            'calculatedBalance' => $runningBalance,
            'transactions' => $transactions,
            'inventorySummary' => $inventorySummary,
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
    private function ensureSystemAccounts(int $farmId): void
    {
        $farmCurrency = Farm::find($farmId)?->currency ?? 'USD';

        $defaults = [
            ['name' => 'Cash Drawer', 'type' => 'cash'],
            ['name' => 'Sales Revenue', 'type' => 'other'],
            ['name' => 'Inventory', 'type' => 'other'],
            ['name' => 'Cost of Goods Sold', 'type' => 'other'],
        ];

        foreach ($defaults as $account) {
            FinancialAccount::firstOrCreate(
                [
                    'farm_id' => $farmId,
                    'account_name' => $account['name'],
                ],
                [
                    'account_type' => $account['type'],
                    'currency' => $farmCurrency,
                    'opening_balance' => 0,
                    'current_balance' => 0,
                    'is_active' => true,
                ]
            );
        }
    }

    private function calculateAccountBalances(int $farmId): array
    {
        return Transaction::where('farm_id', $farmId)
            ->whereNotNull('financial_account_id')
            ->selectRaw('financial_account_id,
                SUM(CASE WHEN type = "income" THEN amount ELSE 0 END) as income_total,
                SUM(CASE WHEN type = "expense" THEN amount ELSE 0 END) as expense_total,
                SUM(CASE WHEN type = "transfer" THEN amount ELSE 0 END) as transfer_total')
            ->groupBy('financial_account_id')
            ->get()
            ->mapWithKeys(function ($row) {
                $balance = ($row->income_total + $row->transfer_total) - $row->expense_total;
                return [(int) $row->financial_account_id => (float) $balance];
            })
            ->toArray();
    }

    private function buildSummary(int $farmId, $accountsQuery, array $accountBalances): array
    {
        $totalAccounts = (clone $accountsQuery)->count();
        $activeAccounts = (clone $accountsQuery)->where('is_active', true)->count();

        $cashAccountIds = (clone $accountsQuery)->where('account_type', 'cash')->pluck('id');
        $cashOnHand = $cashAccountIds->sum(fn ($id) => $accountBalances[$id] ?? 0);

        $salesRevenue = Sale::where('farm_id', $farmId)
            ->where('status', 'completed')
            ->sum('total_amount');

        $inventoryValue = InventoryItem::where('farm_id', $farmId)
            ->selectRaw('SUM(quantity * unit_cost) as total_value')
            ->value('total_value') ?? 0;

        $cogs = Transaction::where('farm_id', $farmId)
            ->where('description', 'like', 'COGS for Sale #%')
            ->sum('amount');

        return [
            'total_accounts' => $totalAccounts,
            'active_accounts' => $activeAccounts,
            'cash_balance' => (float) $cashOnHand,
            'sales_revenue' => (float) $salesRevenue,
            'inventory_value' => (float) $inventoryValue,
            'cogs' => (float) $cogs,
        ];
    }

    private function attachSaleReferences($paginator, int $farmId): void
    {
        $collection = $paginator->getCollection();

        if ($collection->isEmpty()) {
            return;
        }

        $referenceNumbers = $collection
            ->pluck('reference_number')
            ->filter(fn ($ref) => filled($ref) && str_starts_with($ref, 'SALE-'));

        $descriptionNumbers = $collection
            ->map(function ($transaction) {
                if (preg_match('/Sale #(?P<number>SALE-[A-Z0-9\-]+)/i', $transaction->description ?? '', $matches)) {
                    return strtoupper($matches['number']);
                }

                return null;
            })
            ->filter();

        $saleNumbers = $referenceNumbers
            ->merge($descriptionNumbers)
            ->unique()
            ->values();

        if ($saleNumbers->isEmpty()) {
            return;
        }

        $sales = Sale::where('farm_id', $farmId)
            ->whereIn('sale_number', $saleNumbers)
            ->get(['id', 'sale_number'])
            ->keyBy('sale_number');

        $collection->transform(function ($transaction) use ($sales) {
            $saleNumber = null;

            if ($transaction->reference_number && isset($sales[$transaction->reference_number])) {
                $saleNumber = $transaction->reference_number;
            } elseif (preg_match('/Sale #(?P<number>SALE-[A-Z0-9\-]+)/i', $transaction->description ?? '', $matches)) {
                $matched = strtoupper($matches['number']);
                if (isset($sales[$matched])) {
                    $saleNumber = $matched;
                }
            }

            if ($saleNumber) {
                $transaction->sale_reference = $saleNumber;
                $transaction->sale_id = $sales[$saleNumber]->id;
            }

            return $transaction;
        });
    }
}
