<?php

use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SalePayment;
use App\Models\Transaction;
use App\Models\FinancialAccount;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('transactions:fix-types {--dry-run}', function () {
    $dryRun = $this->option('dry-run');

    $saleReferenceQuery = Transaction::where('reference_number', 'like', 'SALE-%');

    $saleReceiptQuery = (clone $saleReferenceQuery)
        ->where('description', 'like', 'Sale receipt #%');

    $revenueQuery = (clone $saleReferenceQuery)
        ->where('description', 'like', 'Sales revenue #%');

    $cogsQuery = Transaction::where('description', 'like', 'COGS for Sale #%');
    $inventoryQuery = Transaction::where('description', 'like', 'Inventory sold - Sale #%');

    $receiptCount = (clone $saleReceiptQuery)->where('type', '!=', 'transfer')->count();
    $revenueCount = (clone $revenueQuery)->where('type', '!=', 'income')->count();
    $cogsCount = (clone $cogsQuery)->where('type', '!=', 'expense')->count();
    $inventoryCount = (clone $inventoryQuery)->where('type', '!=', 'transfer')->count();

    if (!$dryRun) {
        if ($receiptCount > 0) {
            $saleReceiptQuery->where('type', '!=', 'transfer')->update(['type' => 'transfer']);
        }

        if ($revenueCount > 0) {
            $revenueQuery->where('type', '!=', 'income')->update(['type' => 'income']);
        }

        if ($cogsCount > 0) {
            $cogsQuery->where('type', '!=', 'expense')->update(['type' => 'expense']);
        }

        if ($inventoryCount > 0) {
            $inventoryQuery->where('type', '!=', 'transfer')->update(['type' => 'transfer']);
        }
    }

    $this->info(match (true) {
        $dryRun => sprintf(
            'Dry run: %d receipts -> transfer, %d revenue -> income, %d COGS -> expense, %d inventory -> transfer.',
            $receiptCount,
            $revenueCount,
            $cogsCount,
            $inventoryCount
        ),
        default => sprintf(
            'Updated %d receipts, %d revenue, %d COGS and %d inventory transactions.',
            $receiptCount,
            $revenueCount,
            $cogsCount,
            $inventoryCount
        ),
    });
})->purpose('Normalize POS transaction types (cash/inventory as transfers, revenue income, COGS expense)');

Artisan::command('sales:clear {--force}', function () {
    $force = $this->option('force');

    if (!$force && !$this->confirm('This will permanently delete all sales, sale items, payments, and related transactions. Continue?')) {
        $this->info('Operation cancelled.');
        return;
    }

    DB::transaction(function () use (&$saleCount, &$itemCount, &$paymentCount, &$transactionCount) {
        $saleData = Sale::select('id', 'sale_number')->get();

        $saleIds = $saleData->pluck('id');
        $saleNumbers = $saleData->pluck('sale_number')->filter()->all();

        $paymentCount = SalePayment::whereIn('sale_id', $saleIds)->delete();
        $itemCount = SaleItem::whereIn('sale_id', $saleIds)->delete();

        $transactionCount = Transaction::where(function ($query) use ($saleNumbers) {
            if (!empty($saleNumbers)) {
                $query->whereIn('reference_number', $saleNumbers);
            }

            $query->orWhere('description', 'like', 'Sale receipt #%')
                ->orWhere('description', 'like', 'COGS for Sale #%')
                ->orWhere('description', 'like', 'Inventory sold - Sale #%');
        })->delete();

        $saleCount = Sale::whereIn('id', $saleIds)->delete();
    });

    $this->info(sprintf(
        'Deleted %d sales, %d sale items, %d payments, and %d related transactions.',
        $saleCount ?? 0,
        $itemCount ?? 0,
        $paymentCount ?? 0,
        $transactionCount ?? 0
    ));
})->purpose('Remove all POS sales records and their related financial transactions');

Artisan::command('accounts:reset-cash {--account=Cash Drawer}', function () {
    $accountName = $this->option('account');

    $accounts = FinancialAccount::where('account_name', $accountName)->get();

    if ($accounts->isEmpty()) {
        $this->warn(sprintf('No accounts named "%s" were found.', $accountName));
        return;
    }

    $affected = FinancialAccount::whereIn('id', $accounts->pluck('id'))
        ->update(['current_balance' => 0]);

    $this->info(sprintf('Reset %d "%s" account(s) to a zero balance.', $affected, $accountName));
})->purpose('Zero out the stored balance for the Cash Drawer (or a named) account');

Artisan::command('sales:backfill-revenue {--dry-run}', function () {
    $dryRun = $this->option('dry-run');
    $inserted = 0;

    Sale::with('farm')
        ->chunkById(200, function ($sales) use (&$inserted, $dryRun) {
            foreach ($sales as $sale) {
                $farmCurrency = $sale->currency ?: optional($sale->farm)->currency ?: 'USD';

                $account = FinancialAccount::firstOrCreate(
                    [
                        'farm_id' => $sale->farm_id,
                        'account_name' => 'Sales Revenue',
                    ],
                    [
                        'account_type' => 'other',
                        'currency' => $farmCurrency,
                        'opening_balance' => 0,
                        'current_balance' => 0,
                        'is_active' => true,
                    ]
                );

                $exists = Transaction::where('financial_account_id', $account->id)
                    ->where('reference_number', $sale->sale_number)
                    ->where('description', 'like', 'Sales revenue #%')
                    ->exists();

                if ($exists) {
                    continue;
                }

                if (!$dryRun) {
                    Transaction::create([
                        'farm_id' => $sale->farm_id,
                        'financial_account_id' => $account->id,
                        'type' => 'income',
                        'amount' => $sale->total_amount,
                        'currency' => $sale->currency,
                        'description' => "Sales revenue #{$sale->sale_number}",
                        'transaction_date' => $sale->sale_date,
                        'reference_number' => $sale->sale_number,
                        'created_by' => $sale->cashier_id,
                    ]);
                }

                $inserted++;
            }
        });

    $this->info($dryRun
        ? "Dry run: {$inserted} revenue transactions would be inserted."
        : "Inserted {$inserted} revenue transactions.");
})->purpose('Backfill missing revenue transactions for existing sales');
