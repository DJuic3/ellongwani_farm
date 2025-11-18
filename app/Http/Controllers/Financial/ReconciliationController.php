<?php

namespace App\Http\Controllers\Financial;

use App\Http\Controllers\Controller;
use App\Models\BankReconciliation;
use App\Models\FinancialAccount;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Str;

class ReconciliationController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Financial/Reconciliations/Index', [
                'noFarm' => true,
                'reconciliations' => [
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
        
        $reconciliations = BankReconciliation::where('farm_id', $farmId)
            ->with('financialAccount')
            ->latest('statement_date')
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_reconciliations' => BankReconciliation::where('farm_id', $farmId)->count(),
            'completed' => BankReconciliation::where('farm_id', $farmId)
                ->where('status', 'completed')
                ->count(),
            'in_progress' => BankReconciliation::where('farm_id', $farmId)
                ->where('status', 'in_progress')
                ->count(),
            'discrepancies' => BankReconciliation::where('farm_id', $farmId)
                ->where('status', 'discrepancy')
                ->count(),
            'by_status' => BankReconciliation::where('farm_id', $farmId)
                ->selectRaw('status, count(*) as count')
                ->groupBy('status')
                ->pluck('count', 'status')
                ->toArray(),
        ];

        return Inertia::render('Financial/Reconciliations/Index', [
            'reconciliations' => $reconciliations,
            'stats' => $stats,
        ]);
    }

    public function create(): Response
    {
        $farmId = request()->user()->current_farm_id;
        $accounts = $farmId ? FinancialAccount::where('farm_id', $farmId)->where('is_active', true)->orderBy('account_name')->get() : [];

        return Inertia::render('Financial/Reconciliations/Create', [
            'accounts' => $accounts,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'financial_account_id' => 'required|exists:financial_accounts,id',
            'statement_date' => 'required|date',
            'statement_balance' => 'required|numeric',
            'book_balance' => 'required|numeric',
            'status' => 'required|in:draft,in_progress,completed,discrepancy',
            'notes' => 'nullable|string',
            'adjustment_amount' => 'nullable|numeric',
            'adjustment_reason' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        // Auto-generate reconciliation number
        $reconciliationNumber = 'RECON-' . strtoupper(Str::random(8));
        while (BankReconciliation::where('reconciliation_number', $reconciliationNumber)->exists()) {
            $reconciliationNumber = 'RECON-' . strtoupper(Str::random(8));
        }

        $validated['farm_id'] = $farmId;
        $validated['reconciliation_number'] = $reconciliationNumber;
        $validated['reconciled_balance'] = $validated['statement_balance'] + ($validated['adjustment_amount'] ?? 0);
        $reconciliation = BankReconciliation::create($validated);

        event(new DataUpdated($farmId, 'reconciliation', ['id' => $reconciliation->id]));

        return redirect()->route('reconciliations.show', $reconciliation->id)
            ->with('success', 'Bank reconciliation created successfully.');
    }

    public function show(BankReconciliation $reconciliation): Response
    {
        $reconciliation->load(['financialAccount', 'reconciledBy']);

        return Inertia::render('Financial/Reconciliations/Show', [
            'reconciliation' => $reconciliation,
        ]);
    }

    public function edit(BankReconciliation $reconciliation): Response
    {
        $farmId = request()->user()->current_farm_id;
        $accounts = $farmId ? FinancialAccount::where('farm_id', $farmId)->where('is_active', true)->orderBy('account_name')->get() : [];

        return Inertia::render('Financial/Reconciliations/Edit', [
            'reconciliation' => $reconciliation,
            'accounts' => $accounts,
        ]);
    }

    public function update(Request $request, BankReconciliation $reconciliation)
    {
        $validated = $request->validate([
            'financial_account_id' => 'required|exists:financial_accounts,id',
            'statement_date' => 'required|date',
            'statement_balance' => 'required|numeric',
            'book_balance' => 'required|numeric',
            'status' => 'required|in:draft,in_progress,completed,discrepancy',
            'notes' => 'nullable|string',
            'adjustment_amount' => 'nullable|numeric',
            'adjustment_reason' => 'nullable|string',
        ]);

        $validated['reconciled_balance'] = $validated['statement_balance'] + ($validated['adjustment_amount'] ?? 0);
        
        if ($validated['status'] === 'completed' && !$reconciliation->reconciled_at) {
            $validated['reconciled_by'] = $request->user()->id;
            $validated['reconciled_at'] = now();
        }

        $reconciliation->update($validated);

        event(new DataUpdated($reconciliation->farm_id, 'reconciliation', ['id' => $reconciliation->id]));

        return redirect()->route('reconciliations.show', $reconciliation->id)
            ->with('success', 'Bank reconciliation updated successfully.');
    }

    public function destroy(BankReconciliation $reconciliation)
    {
        $reconciliation->delete();

        return redirect()->route('reconciliations.index')
            ->with('success', 'Bank reconciliation deleted successfully.');
    }
}
