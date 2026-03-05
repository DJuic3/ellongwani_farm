<?php

namespace App\Console\Commands;

use App\Models\Budget;
use App\Models\Farm;
use App\Models\FinancialAccount;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Sale;
use App\Models\Transaction;
use Illuminate\Console\Command;

class PopulateFinancialAccounts extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'financial:populate-accounts {--farm_id= : Populate only one farm} {--dry-run : Preview only, no writes}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Populate and align financial accounts from existing farm financial data';

    public function handle(): int
    {
        $dryRun = (bool) $this->option('dry-run');
        $farmId = $this->option('farm_id');

        $farms = Farm::query()
            ->when($farmId, fn ($query) => $query->where('id', (int) $farmId))
            ->get(['id', 'name', 'currency']);

        if ($farms->isEmpty()) {
            $this->warn('No farms found for the given criteria.');
            return self::SUCCESS;
        }

        $totalCreated = 0;
        $totalAssigned = 0;
        $totalBalancesUpdated = 0;

        foreach ($farms as $farm) {
            $this->newLine();
            $this->info("Processing farm #{$farm->id}: {$farm->name}");

            $farmCurrency = strtoupper((string) ($farm->currency ?: 'USD'));
            $currencies = $this->collectFarmCurrencies((int) $farm->id, $farmCurrency);

            $created = 0;
            $assigned = 0;
            $balancesUpdated = 0;

            $defaultTemplates = [
                ['name' => 'Cash Drawer', 'type' => 'cash'],
                ['name' => 'Sales Revenue', 'type' => 'other'],
                ['name' => 'Inventory', 'type' => 'other'],
                ['name' => 'Cost of Goods Sold', 'type' => 'other'],
                ['name' => 'Accounts Receivable', 'type' => 'other'],
                ['name' => 'Accounts Payable', 'type' => 'credit'],
            ];

            foreach ($defaultTemplates as $template) {
                if ($this->ensureAccount(
                    farmId: (int) $farm->id,
                    accountName: $template['name'],
                    accountType: $template['type'],
                    currency: $farmCurrency,
                    dryRun: $dryRun
                )) {
                    $created++;
                }

                foreach ($currencies as $currency) {
                    if ($currency === $farmCurrency) {
                        continue;
                    }

                    $multiCurrencyName = "{$template['name']} ({$currency})";
                    if ($this->ensureAccount(
                        farmId: (int) $farm->id,
                        accountName: $multiCurrencyName,
                        accountType: $template['type'],
                        currency: $currency,
                        dryRun: $dryRun
                    )) {
                        $created++;
                    }
                }
            }

            $incomeCategories = Transaction::where('farm_id', $farm->id)
                ->where('type', 'income')
                ->whereNotNull('category')
                ->pluck('category')
                ->filter()
                ->unique()
                ->values();

            foreach ($incomeCategories as $category) {
                if ($this->ensureAccount(
                    farmId: (int) $farm->id,
                    accountName: 'Income - ' . trim((string) $category),
                    accountType: 'other',
                    currency: $farmCurrency,
                    dryRun: $dryRun
                )) {
                    $created++;
                }
            }

            $expenseCategories = Transaction::where('farm_id', $farm->id)
                ->where('type', 'expense')
                ->whereNotNull('category')
                ->pluck('category')
                ->filter()
                ->unique()
                ->values();

            foreach ($expenseCategories as $category) {
                if ($this->ensureAccount(
                    farmId: (int) $farm->id,
                    accountName: 'Expense - ' . trim((string) $category),
                    accountType: 'other',
                    currency: $farmCurrency,
                    dryRun: $dryRun
                )) {
                    $created++;
                }
            }

            $unassignedTransactions = Transaction::where('farm_id', $farm->id)
                ->whereNull('financial_account_id')
                ->orderBy('id')
                ->get(['id', 'type', 'category', 'currency']);

            foreach ($unassignedTransactions as $transaction) {
                $currency = strtoupper((string) ($transaction->currency ?: $farmCurrency));
                $category = trim((string) ($transaction->category ?: ''));
                $targetName = match ($transaction->type) {
                    'income' => $category !== '' ? 'Income - ' . $category : 'Sales Revenue',
                    'expense' => $category !== '' ? 'Expense - ' . $category : 'Cost of Goods Sold',
                    default => 'Cash Drawer',
                };

                $account = $this->resolveAccount((int) $farm->id, $targetName, $currency, $farmCurrency);
                if (!$account) {
                    continue;
                }

                if (!$dryRun) {
                    $transaction->financial_account_id = $account->id;
                    $transaction->save();
                }

                $assigned++;
            }

            $balanceRows = Transaction::where('farm_id', $farm->id)
                ->whereNotNull('financial_account_id')
                ->selectRaw('financial_account_id,
                    SUM(CASE WHEN type = "income" THEN amount ELSE 0 END) as income_total,
                    SUM(CASE WHEN type = "expense" THEN amount ELSE 0 END) as expense_total,
                    SUM(CASE WHEN type = "transfer" THEN amount ELSE 0 END) as transfer_total')
                ->groupBy('financial_account_id')
                ->get();

            foreach ($balanceRows as $row) {
                $account = FinancialAccount::where('farm_id', $farm->id)->find($row->financial_account_id);
                if (!$account) {
                    continue;
                }

                $netMovement = ((float) $row->income_total + (float) $row->transfer_total) - (float) $row->expense_total;
                $newBalance = (float) $account->opening_balance + $netMovement;

                if (!$dryRun) {
                    $account->current_balance = $newBalance;
                    $account->save();
                }

                $balancesUpdated++;
            }

            $this->line("Created accounts: {$created}");
            $this->line("Assigned unlinked transactions: {$assigned}");
            $this->line("Updated account balances: {$balancesUpdated}");

            $totalCreated += $created;
            $totalAssigned += $assigned;
            $totalBalancesUpdated += $balancesUpdated;
        }

        $this->newLine();
        $this->info('Completed financial account population.');
        $this->info("Total created: {$totalCreated}");
        $this->info("Total assigned: {$totalAssigned}");
        $this->info("Total balances updated: {$totalBalancesUpdated}");
        if ($dryRun) {
            $this->comment('Dry run mode: no records were modified.');
        }

        return self::SUCCESS;
    }

    private function collectFarmCurrencies(int $farmId, string $farmCurrency): array
    {
        return collect([$farmCurrency])
            ->merge(Transaction::where('farm_id', $farmId)->pluck('currency'))
            ->merge(Sale::where('farm_id', $farmId)->pluck('currency'))
            ->merge(Payment::where('farm_id', $farmId)->pluck('currency'))
            ->merge(Invoice::where('farm_id', $farmId)->pluck('currency'))
            ->merge(Budget::where('farm_id', $farmId)->pluck('currency'))
            ->filter()
            ->map(fn ($currency) => strtoupper((string) $currency))
            ->unique()
            ->values()
            ->toArray();
    }

    private function ensureAccount(int $farmId, string $accountName, string $accountType, string $currency, bool $dryRun): bool
    {
        $exists = FinancialAccount::where('farm_id', $farmId)
            ->where('account_name', $accountName)
            ->exists();

        if ($exists) {
            return false;
        }

        if (!$dryRun) {
            FinancialAccount::create([
                'farm_id' => $farmId,
                'account_name' => $accountName,
                'account_type' => $accountType,
                'currency' => $currency,
                'opening_balance' => 0,
                'current_balance' => 0,
                'is_active' => true,
            ]);
        }

        return true;
    }

    private function resolveAccount(int $farmId, string $baseName, string $currency, string $farmCurrency): ?FinancialAccount
    {
        $candidates = [
            "{$baseName} ({$currency})",
            $baseName,
            "{$baseName} ({$farmCurrency})",
        ];

        foreach ($candidates as $name) {
            $account = FinancialAccount::where('farm_id', $farmId)
                ->where('account_name', $name)
                ->first();
            if ($account) {
                return $account;
            }
        }

        return null;
    }
}
