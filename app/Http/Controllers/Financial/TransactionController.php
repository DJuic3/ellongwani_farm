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
        
        $transactions = Transaction::where('farm_id', $farmId)
            ->with(['financialAccount', 'supplier', 'customer'])
            ->latest('transaction_date')
            ->paginate(20);

        return Inertia::render('Financial/Transactions/Index', [
            'transactions' => $transactions,
            'summary' => $this->financialService->getFinancialSummary($farmId),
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
}
