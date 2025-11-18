<?php

namespace App\Http\Controllers\Financial;

use App\Http\Controllers\Controller;
use App\Services\FinancialService;
use App\Models\Transaction;
use App\Models\FinancialAccount;
use App\Models\Supplier;
use App\Models\Customer;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function __construct(
        private FinancialService $financialService
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Financial/Transactions/Index', [
                'noFarm' => true,
                'transactions' => [
                    'data' => [],
                    'current_page' => 1,
                    'first_page_url' => null,
                    'from' => null,
                    'last_page' => 1,
                    'last_page_url' => null,
                    'links' => [],
                    'next_page_url' => null,
                    'path' => request()->url(),
                    'per_page' => 20,
                    'prev_page_url' => null,
                    'to' => null,
                    'total' => 0,
                ],
                'summary' => [
                    'income' => 0,
                    'expenses' => 0,
                    'profit' => 0,
                ],
            ]);
        }
        
        $filters = $request->only(['search', 'type', 'category', 'from_date', 'to_date']);
        
        $baseQuery = Transaction::where('farm_id', $farmId)
            ->with(['financialAccount', 'supplier', 'customer']);
        
        $filteredQuery = $this->applyFilters(clone $baseQuery, $filters);
        
        $transactions = $filteredQuery
            ->latest('transaction_date')
            ->paginate(20)
            ->withQueryString();

        // Calculate stats from base query (unfiltered)
        $summary = $this->financialService->getFinancialSummary($farmId);
        $stats = [
            'total_transactions' => Transaction::where('farm_id', $farmId)->count(),
            'income' => $summary['income'],
            'expenses' => $summary['expenses'],
            'profit' => $summary['profit'],
            'by_type' => Transaction::where('farm_id', $farmId)
                ->selectRaw('type, count(*) as count')
                ->groupBy('type')
                ->pluck('count', 'type')
                ->toArray(),
            'recent_transactions' => Transaction::where('farm_id', $farmId)
                ->where('transaction_date', '>=', now()->subDays(30))
                ->count(),
        ];

        // Get unique categories for filter dropdown
        $categories = Transaction::where('farm_id', $farmId)
            ->distinct()
            ->pluck('category')
            ->filter()
            ->map(fn($cat) => ['value' => $cat, 'label' => $cat])
            ->values()
            ->toArray();

        return Inertia::render('Financial/Transactions/Index', [
            'transactions' => $transactions,
            'summary' => $summary,
            'stats' => $stats,
            'filters' => $filters,
            'typeOptions' => [
                ['value' => 'income', 'label' => 'Income'],
                ['value' => 'expense', 'label' => 'Expense'],
                ['value' => 'transfer', 'label' => 'Transfer'],
            ],
            'categoryOptions' => $categories,
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('transactions.index')
                ->with('error', 'Please select a farm first.');
        }
        
        return Inertia::render('Financial/Transactions/Create', [
            'accounts' => FinancialAccount::where('farm_id', $farmId)->get(),
            'suppliers' => Supplier::where('farm_id', $farmId)->get(),
            'customers' => Customer::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'financial_account_id' => 'nullable|exists:financial_accounts,id',
            'transaction_date' => 'required|date',
            'type' => 'required|in:income,expense,transfer',
            'category' => 'required|string',
            'description' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'payment_method' => 'nullable|string',
            'reference_number' => 'nullable|string',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'customer_id' => 'nullable|exists:customers,id',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }
        
        $transaction = $this->financialService->createTransaction(
            $validated,
            $farmId
        );

        // Broadcast data update
        event(new DataUpdated($farmId, 'transaction', ['id' => $transaction->id]));

        return redirect()->route('transactions.index')
            ->with('success', 'Transaction created successfully.');
    }

    private function applyFilters($query, array $filters)
    {
        if (!empty($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('description', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('reference_number', 'like', '%' . $filters['search'] . '%')
                  ->orWhereHas('supplier', function ($sq) use ($filters) {
                      $sq->where('name', 'like', '%' . $filters['search'] . '%');
                  })
                  ->orWhereHas('customer', function ($cq) use ($filters) {
                      $cq->where('name', 'like', '%' . $filters['search'] . '%');
                  });
            });
        }

        if (!empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        if (!empty($filters['category'])) {
            $query->where('category', $filters['category']);
        }

        if (!empty($filters['from_date'])) {
            $query->where('transaction_date', '>=', $filters['from_date']);
        }

        if (!empty($filters['to_date'])) {
            $query->where('transaction_date', '<=', $filters['to_date']);
        }

        return $query;
    }
}
