<?php

namespace App\Services;

use App\Models\FinancialAccount;
use App\Models\Transaction;
use App\Models\Budget;
use App\Models\Invoice;
use App\Models\Payment;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class FinancialService
{
    /**
     * Create a financial account
     */
    public function createAccount(array $data, int $farmId): FinancialAccount
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            $data['current_balance'] = $data['opening_balance'] ?? 0;
            
            return FinancialAccount::create($data);
        });
    }

    /**
     * Create a transaction
     */
    public function createTransaction(array $data, int $farmId): Transaction
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            
            $transaction = Transaction::create($data);
            
            // Update account balance if account is specified
            if (isset($data['financial_account_id'])) {
                $this->updateAccountBalance($data['financial_account_id'], $data['type'], $data['amount']);
            }
            
            // Update budget if applicable
            if (isset($data['category'])) {
                $this->updateBudget($farmId, $data['category'], $data['amount'], $data['type']);
            }
            
            return $transaction;
        });
    }

    /**
     * Create a budget
     */
    public function createBudget(array $data, int $farmId): Budget
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            $data['spent_amount'] = 0;
            
            return Budget::create($data);
        });
    }

    /**
     * Create an invoice
     */
    public function createInvoice(array $data, int $farmId): Invoice
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            
            // Generate invoice number if not provided
            if (!isset($data['invoice_number'])) {
                $data['invoice_number'] = $this->generateInvoiceNumber($farmId, $data['type']);
            }
            
            // Calculate total
            $subtotal = $data['subtotal'] ?? 0;
            $tax = $data['tax_amount'] ?? 0;
            $discount = $data['discount_amount'] ?? 0;
            $data['total_amount'] = $subtotal + $tax - $discount;
            
            return Invoice::create($data);
        });
    }

    /**
     * Process a payment
     */
    public function processPayment(array $data, int $farmId): Payment
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            $data['status'] = 'pending';
            
            $payment = Payment::create($data);
            
            // Update invoice if linked
            if (isset($data['invoice_id'])) {
                $this->updateInvoicePayment($data['invoice_id'], $data['amount']);
            }
            
            // Process payment through gateway if needed
            if (in_array($data['payment_method'], ['stripe', 'paypal'])) {
                // Payment gateway processing would go here
                $payment->update(['status' => 'completed']);
            }
            
            return $payment;
        });
    }

    /**
     * Get financial summary for a farm
     */
    public function getFinancialSummary(int $farmId, ?Carbon $startDate = null, ?Carbon $endDate = null): array
    {
        $startDate = $startDate ?? now()->startOfMonth();
        $endDate = $endDate ?? now()->endOfMonth();
        
        $transactions = Transaction::where('farm_id', $farmId)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->get();
        
        $income = $transactions->where('type', 'income')->sum('amount');
        $expenses = $transactions->where('type', 'expense')->sum('amount');
        
        return [
            'income' => $income,
            'expenses' => $expenses,
            'profit' => $income - $expenses,
            'by_category' => $transactions->groupBy('category')
                ->map(function ($transactions) {
                    return [
                        'income' => $transactions->where('type', 'income')->sum('amount'),
                        'expenses' => $transactions->where('type', 'expense')->sum('amount'),
                    ];
                }),
        ];
    }

    public function getIncomeExpenseTrend(int $farmId, int $months = 6): array
    {
        $start = now()->subMonths($months - 1)->startOfMonth();
        $transactions = Transaction::where('farm_id', $farmId)
            ->where('transaction_date', '>=', $start)
            ->selectRaw('DATE_FORMAT(transaction_date, "%Y-%m") as period, type, SUM(amount) as total')
            ->groupBy('period', 'type')
            ->orderBy('period')
            ->get();

        $periods = collect(range(0, $months - 1))->map(function ($i) use ($start) {
            $date = (clone $start)->addMonths($i);
            return [
                'period' => $date->format('Y-m'),
                'label' => $date->format('M Y'),
            ];
        });

        return $periods->map(function ($period) use ($transactions) {
            $data = $transactions->where('period', $period['period']);
            return [
                'period' => $period['label'],
                'income' => (float) $data->where('type', 'income')->sum('total'),
                'expenses' => (float) $data->where('type', 'expense')->sum('total'),
            ];
        })->values()->toArray();
    }

    public function getCategoryBreakdown(int $farmId, int $limit = 6): array
    {
        return Transaction::where('farm_id', $farmId)
            ->select('category')
            ->selectRaw('SUM(CASE WHEN type = "income" THEN amount ELSE 0 END) as income_total')
            ->selectRaw('SUM(CASE WHEN type = "expense" THEN amount ELSE 0 END) as expense_total')
            ->groupBy('category')
            ->orderByRaw('SUM(ABS(amount)) DESC')
            ->limit($limit)
            ->get()
            ->map(function ($row) {
                return [
                    'category' => $row->category ?? 'Uncategorized',
                    'income' => (float) $row->income_total,
                    'expenses' => (float) $row->expense_total,
                ];
            })
            ->toArray();
    }

    public function getAccountSnapshot(int $farmId): array
    {
        $accounts = FinancialAccount::where('farm_id', $farmId)->get();

        $salesAccount = $accounts->firstWhere('account_name', 'Sales Revenue');
        $inventoryAccount = $accounts->firstWhere('account_name', 'Inventory');
        $cogsAccount = $accounts->firstWhere('account_name', 'Cost of Goods Sold');

        return [
            'cash_on_hand' => (float) $accounts->where('account_type', 'cash')->sum('current_balance'),
            'bank_balances' => (float) $accounts->where('account_type', 'bank')->sum('current_balance'),
            'sales_revenue' => $salesAccount ? (float) $salesAccount->current_balance : 0,
            'inventory_value' => $inventoryAccount ? (float) $inventoryAccount->current_balance : 0,
            'cogs' => $cogsAccount ? (float) $cogsAccount->current_balance : 0,
            'total_accounts' => $accounts->count(),
            'active_accounts' => $accounts->where('is_active', true)->count(),
        ];
    }

    /**
     * Update account balance
     */
    private function updateAccountBalance(int $accountId, string $type, float $amount): void
    {
        $account = FinancialAccount::find($accountId);
        
        if ($type === 'income' || $type === 'transfer') {
            $account->increment('current_balance', $amount);
        } elseif ($type === 'expense') {
            $account->decrement('current_balance', $amount);
        }
    }

    /**
     * Update budget
     */
    private function updateBudget(int $farmId, string $category, float $amount, string $type): void
    {
        if ($type !== 'expense') {
            return;
        }
        
        $budget = Budget::where('farm_id', $farmId)
            ->where('status', 'active')
            ->where('start_date', '<=', now())
            ->where('end_date', '>=', now())
            ->first();
        
        if ($budget) {
            $budget->increment('spent_amount', $amount);
        }
    }

    /**
     * Update invoice payment status
     */
    private function updateInvoicePayment(int $invoiceId, float $amount): void
    {
        $invoice = Invoice::find($invoiceId);
        $paidAmount = Payment::where('invoice_id', $invoiceId)
            ->where('status', 'completed')
            ->sum('amount') + $amount;
        
        if ($paidAmount >= $invoice->total_amount) {
            $invoice->update(['status' => 'paid']);
        } elseif ($paidAmount > 0) {
            $invoice->update(['status' => 'partial']);
        }
    }

    /**
     * Generate invoice number
     */
    private function generateInvoiceNumber(int $farmId, string $type): string
    {
        $prefix = $type === 'sales' ? 'INV' : 'PINV';
        $count = Invoice::where('farm_id', $farmId)
            ->where('type', $type)
            ->count() + 1;
        
        return $prefix . '-' . str_pad($count, 6, '0', STR_PAD_LEFT);
    }
}

