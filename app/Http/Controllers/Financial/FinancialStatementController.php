<?php

namespace App\Http\Controllers\Financial;

use App\Http\Controllers\Controller;
use App\Models\JournalEntryLine;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FinancialStatementController extends Controller
{
    public function trialBalance(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        $filters = [
            'as_of_date' => $request->input('as_of_date', now()->toDateString()),
            'search' => (string) $request->input('search', ''),
            'account_type' => (string) $request->input('account_type', ''),
        ];

        if (!$farmId) {
            return Inertia::render('Financial/Statements/TrialBalance', [
                'noFarm' => true,
                'asOfDate' => $filters['as_of_date'],
                'accounts' => [],
                'totals' => ['debits_usd' => 0, 'credits_usd' => 0],
                'filters' => $filters,
                'accountTypeOptions' => [],
            ]);
        }

        $asOfDate = $filters['as_of_date'];

        $linesQuery = JournalEntryLine::query()
            ->selectRaw('
                financial_accounts.id as account_id,
                financial_accounts.account_name as account_name,
                financial_accounts.account_type as account_type,
                journal_entry_lines.currency as currency,
                COALESCE(SUM(journal_entry_lines.debit_amount), 0) as debit_amount,
                COALESCE(SUM(journal_entry_lines.credit_amount), 0) as credit_amount,
                COALESCE(SUM(journal_entry_lines.debit_usd), 0) as debit_usd,
                COALESCE(SUM(journal_entry_lines.credit_usd), 0) as credit_usd
            ')
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_entry_lines.journal_entry_id')
            ->join('financial_accounts', 'financial_accounts.id', '=', 'journal_entry_lines.financial_account_id')
            ->where('journal_entries.farm_id', $farmId)
            ->where('journal_entries.status', 'posted')
            ->whereDate('journal_entries.entry_date', '<=', $asOfDate);

        if ($filters['search'] !== '') {
            $search = $filters['search'];
            $linesQuery->where(function ($query) use ($search) {
                $query->where('financial_accounts.account_name', 'like', "%{$search}%")
                    ->orWhere('journal_entries.reference_number', 'like', "%{$search}%")
                    ->orWhere('journal_entries.description', 'like', "%{$search}%");
            });
        }

        if ($filters['account_type'] !== '') {
            $linesQuery->where('financial_accounts.account_type', $filters['account_type']);
        }

        $lines = $linesQuery
            ->groupBy('financial_accounts.id', 'financial_accounts.account_name', 'financial_accounts.account_type', 'journal_entry_lines.currency')
            ->orderBy('financial_accounts.account_name')
            ->get();

        $grouped = $lines->groupBy('account_id')->map(function ($accountLines) {
            $first = $accountLines->first();
            $currencyBreakdown = $accountLines->map(function ($row) {
                return [
                    'currency' => $row->currency,
                    'debit_amount' => (float) $row->debit_amount,
                    'credit_amount' => (float) $row->credit_amount,
                ];
            })->values()->toArray();

            return [
                'account_id' => (int) $first->account_id,
                'account_name' => $first->account_name,
                'account_type' => $first->account_type,
                'debits_usd' => (float) $accountLines->sum('debit_usd'),
                'credits_usd' => (float) $accountLines->sum('credit_usd'),
                'balance_usd' => (float) $accountLines->sum('debit_usd') - (float) $accountLines->sum('credit_usd'),
                'currency_breakdown' => $currencyBreakdown,
            ];
        })->values();

        return Inertia::render('Financial/Statements/TrialBalance', [
            'asOfDate' => $asOfDate,
            'accounts' => $grouped,
            'totals' => [
                'debits_usd' => (float) $grouped->sum('debits_usd'),
                'credits_usd' => (float) $grouped->sum('credits_usd'),
            ],
            'filters' => $filters,
            'accountTypeOptions' => [
                ['value' => 'bank', 'label' => 'Bank'],
                ['value' => 'cash', 'label' => 'Cash'],
                ['value' => 'credit', 'label' => 'Credit'],
                ['value' => 'investment', 'label' => 'Investment'],
                ['value' => 'other', 'label' => 'Other'],
            ],
        ]);
    }

    public function incomeStatement(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        $filters = [
            'from_date' => $request->input('from_date', now()->startOfMonth()->toDateString()),
            'to_date' => $request->input('to_date', now()->endOfMonth()->toDateString()),
            'search' => (string) $request->input('search', ''),
            'account_type' => (string) $request->input('account_type', ''),
        ];

        $fromDate = $filters['from_date'];
        $toDate = $filters['to_date'];

        if (!$farmId) {
            return Inertia::render('Financial/Statements/IncomeStatement', [
                'noFarm' => true,
                'fromDate' => $fromDate,
                'toDate' => $toDate,
                'revenue' => [],
                'expenses' => [],
                'totals' => ['revenue_usd' => 0, 'expenses_usd' => 0, 'net_income_usd' => 0],
                'filters' => $filters,
                'accountTypeOptions' => [],
            ]);
        }

        $accountRows = $this->statementRows(
            farmId: $farmId,
            fromDate: $fromDate,
            toDate: $toDate,
            search: $filters['search'],
            accountType: $filters['account_type'],
        );

        $revenue = $accountRows->filter(fn ($row) => $row['section'] === 'revenue')->values();
        $expenses = $accountRows->filter(fn ($row) => $row['section'] === 'expense')->values();

        $totalRevenue = (float) $revenue->sum('amount_usd');
        $totalExpenses = (float) $expenses->sum('amount_usd');

        return Inertia::render('Financial/Statements/IncomeStatement', [
            'fromDate' => $fromDate,
            'toDate' => $toDate,
            'revenue' => $revenue,
            'expenses' => $expenses,
            'totals' => [
                'revenue_usd' => $totalRevenue,
                'expenses_usd' => $totalExpenses,
                'net_income_usd' => $totalRevenue - $totalExpenses,
            ],
            'filters' => $filters,
            'accountTypeOptions' => [
                ['value' => 'bank', 'label' => 'Bank'],
                ['value' => 'cash', 'label' => 'Cash'],
                ['value' => 'credit', 'label' => 'Credit'],
                ['value' => 'investment', 'label' => 'Investment'],
                ['value' => 'other', 'label' => 'Other'],
            ],
        ]);
    }

    public function balanceSheet(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        $filters = [
            'as_of_date' => $request->input('as_of_date', now()->toDateString()),
            'search' => (string) $request->input('search', ''),
            'account_type' => (string) $request->input('account_type', ''),
        ];
        $asOfDate = $filters['as_of_date'];

        if (!$farmId) {
            return Inertia::render('Financial/Statements/BalanceSheet', [
                'noFarm' => true,
                'asOfDate' => $asOfDate,
                'assets' => [],
                'liabilities' => [],
                'equity' => [],
                'totals' => ['assets_usd' => 0, 'liabilities_usd' => 0, 'equity_usd' => 0],
                'filters' => $filters,
                'accountTypeOptions' => [],
            ]);
        }

        $rowsQuery = JournalEntryLine::query()
            ->selectRaw('
                financial_accounts.id as account_id,
                financial_accounts.account_name as account_name,
                financial_accounts.account_type as account_type,
                COALESCE(SUM(journal_entry_lines.debit_usd), 0) as debit_usd,
                COALESCE(SUM(journal_entry_lines.credit_usd), 0) as credit_usd
            ')
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_entry_lines.journal_entry_id')
            ->join('financial_accounts', 'financial_accounts.id', '=', 'journal_entry_lines.financial_account_id')
            ->where('journal_entries.farm_id', $farmId)
            ->where('journal_entries.status', 'posted')
            ->whereDate('journal_entries.entry_date', '<=', $asOfDate);

        if ($filters['search'] !== '') {
            $search = $filters['search'];
            $rowsQuery->where(function ($query) use ($search) {
                $query->where('financial_accounts.account_name', 'like', "%{$search}%")
                    ->orWhere('journal_entries.reference_number', 'like', "%{$search}%")
                    ->orWhere('journal_entries.description', 'like', "%{$search}%");
            });
        }

        if ($filters['account_type'] !== '') {
            $rowsQuery->where('financial_accounts.account_type', $filters['account_type']);
        }

        $rows = $rowsQuery
            ->groupBy('financial_accounts.id', 'financial_accounts.account_name', 'financial_accounts.account_type')
            ->orderBy('financial_accounts.account_name')
            ->get()
            ->map(function ($row) {
                $section = $this->classifyAccount($row->account_name, $row->account_type);
                $debitUsd = (float) $row->debit_usd;
                $creditUsd = (float) $row->credit_usd;

                $balanceUsd = match ($section) {
                    'asset', 'expense' => $debitUsd - $creditUsd,
                    default => $creditUsd - $debitUsd,
                };

                return [
                    'account_id' => (int) $row->account_id,
                    'account_name' => $row->account_name,
                    'section' => $section,
                    'balance_usd' => $balanceUsd,
                ];
            });

        $assets = $rows->filter(fn ($row) => $row['section'] === 'asset' && $row['balance_usd'] !== 0)->values();
        $liabilities = $rows->filter(fn ($row) => $row['section'] === 'liability' && $row['balance_usd'] !== 0)->values();
        $equity = $rows->filter(fn ($row) => $row['section'] === 'equity' && $row['balance_usd'] !== 0)->values();

        return Inertia::render('Financial/Statements/BalanceSheet', [
            'asOfDate' => $asOfDate,
            'assets' => $assets,
            'liabilities' => $liabilities,
            'equity' => $equity,
            'totals' => [
                'assets_usd' => (float) $assets->sum('balance_usd'),
                'liabilities_usd' => (float) $liabilities->sum('balance_usd'),
                'equity_usd' => (float) $equity->sum('balance_usd'),
            ],
            'filters' => $filters,
            'accountTypeOptions' => [
                ['value' => 'bank', 'label' => 'Bank'],
                ['value' => 'cash', 'label' => 'Cash'],
                ['value' => 'credit', 'label' => 'Credit'],
                ['value' => 'investment', 'label' => 'Investment'],
                ['value' => 'other', 'label' => 'Other'],
            ],
        ]);
    }

    private function statementRows(int $farmId, string $fromDate, string $toDate, string $search = '', string $accountType = '')
    {
        $query = JournalEntryLine::query()
            ->selectRaw('
                financial_accounts.id as account_id,
                financial_accounts.account_name as account_name,
                financial_accounts.account_type as account_type,
                journal_entry_lines.currency as currency,
                COALESCE(SUM(journal_entry_lines.debit_amount), 0) as debit_amount,
                COALESCE(SUM(journal_entry_lines.credit_amount), 0) as credit_amount,
                COALESCE(SUM(journal_entry_lines.debit_usd), 0) as debit_usd,
                COALESCE(SUM(journal_entry_lines.credit_usd), 0) as credit_usd
            ')
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_entry_lines.journal_entry_id')
            ->join('financial_accounts', 'financial_accounts.id', '=', 'journal_entry_lines.financial_account_id')
            ->where('journal_entries.farm_id', $farmId)
            ->where('journal_entries.status', 'posted')
            ->whereDate('journal_entries.entry_date', '>=', $fromDate)
            ->whereDate('journal_entries.entry_date', '<=', $toDate)
            ->groupBy('financial_accounts.id', 'financial_accounts.account_name', 'financial_accounts.account_type', 'journal_entry_lines.currency');

        if ($search !== '') {
            $query->where(function ($innerQuery) use ($search) {
                $innerQuery->where('financial_accounts.account_name', 'like', "%{$search}%")
                    ->orWhere('journal_entries.reference_number', 'like', "%{$search}%")
                    ->orWhere('journal_entries.description', 'like', "%{$search}%");
            });
        }

        if ($accountType !== '') {
            $query->where('financial_accounts.account_type', $accountType);
        }

        return $query
            ->get()
            ->groupBy('account_id')
            ->map(function ($accountLines) {
                $first = $accountLines->first();
                $section = $this->classifyAccount($first->account_name, $first->account_type);
                if (!in_array($section, ['revenue', 'expense'], true)) {
                    return null;
                }

                $debitUsd = (float) $accountLines->sum('debit_usd');
                $creditUsd = (float) $accountLines->sum('credit_usd');
                $amountUsd = $section === 'revenue'
                    ? ($creditUsd - $debitUsd)
                    : ($debitUsd - $creditUsd);

                $currencyBreakdown = $accountLines->map(function ($row) use ($section) {
                    $amount = $section === 'revenue'
                        ? ((float) $row->credit_amount - (float) $row->debit_amount)
                        : ((float) $row->debit_amount - (float) $row->credit_amount);

                    return [
                        'currency' => $row->currency,
                        'amount' => $amount,
                    ];
                })->values()->toArray();

                return [
                    'account_id' => (int) $first->account_id,
                    'account_name' => $first->account_name,
                    'section' => $section,
                    'amount_usd' => $amountUsd,
                    'currency_breakdown' => $currencyBreakdown,
                ];
            })
            ->filter()
            ->values();
    }

    private function classifyAccount(string $accountName, string $accountType): string
    {
        $name = strtolower($accountName);

        if (str_contains($name, 'revenue') || str_contains($name, 'sales') || str_contains($name, 'income')) {
            return 'revenue';
        }

        if (str_contains($name, 'expense') || str_contains($name, 'cost') || str_contains($name, 'cogs')) {
            return 'expense';
        }

        if (str_contains($name, 'equity') || str_contains($name, 'capital') || str_contains($name, 'retained')) {
            return 'equity';
        }

        if (str_contains($name, 'payable') || str_contains($name, 'loan') || $accountType === 'credit') {
            return 'liability';
        }

        return 'asset';
    }
}
