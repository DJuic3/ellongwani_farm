<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinancialAccount;
use App\Models\Transaction;
use App\Models\InventoryItem;
use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AccountController extends Controller
{
    /**
     * Get list of financial accounts
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;

            if (!$farmId) {
                return response()->json([
                    'success' => false,
                    'message' => 'No farm selected.',
                ], 400);
            }

            $accounts = FinancialAccount::where('farm_id', $farmId)
                ->orderBy('account_type')
                ->orderBy('account_name')
                ->get();

            // Calculate balances
            $accountBalances = Transaction::where('farm_id', $farmId)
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

            // Calculate summary stats
            $salesRevenue = Sale::where('farm_id', $farmId)
                ->where('status', 'completed')
                ->sum('total_amount');

            $inventoryValue = InventoryItem::where('farm_id', $farmId)
                ->selectRaw('SUM(quantity * unit_cost) as total_value')
                ->value('total_value') ?? 0;

            $accountsData = $accounts->map(function ($account) use ($accountBalances) {
                return [
                    'id' => $account->id,
                    'account_name' => $account->account_name,
                    'account_type' => $account->account_type,
                    'account_number' => $account->account_number,
                    'bank_name' => $account->bank_name,
                    'currency' => $account->currency,
                    'opening_balance' => (float) $account->opening_balance,
                    'current_balance' => (float) $account->current_balance,
                    'calculated_balance' => $accountBalances[$account->id] ?? (float) $account->current_balance,
                    'is_active' => $account->is_active,
                    'notes' => $account->notes,
                    'created_at' => $account->created_at->toISOString(),
                    'updated_at' => $account->updated_at->toISOString(),
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $accountsData,
                'summary' => [
                    'total_accounts' => $accounts->count(),
                    'active_accounts' => $accounts->where('is_active', true)->count(),
                    'sales_revenue' => (float) $salesRevenue,
                    'inventory_value' => (float) $inventoryValue,
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve accounts.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get single account with transactions
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;

            if (!$farmId) {
                return response()->json([
                    'success' => false,
                    'message' => 'No farm selected.',
                ], 400);
            }

            $account = FinancialAccount::where('farm_id', $farmId)
                ->findOrFail($id);

            // Get recent transactions
            $perPage = min($request->input('per_page', 25), 100);
            $transactions = Transaction::where('financial_account_id', $account->id)
                ->orderByDesc('transaction_date')
                ->orderByDesc('created_at')
                ->paginate($perPage);

            // Calculate balance
            $accountBalances = Transaction::where('farm_id', $farmId)
                ->where('financial_account_id', $account->id)
                ->selectRaw('
                    SUM(CASE WHEN type = "income" THEN amount ELSE 0 END) as income_total,
                    SUM(CASE WHEN type = "expense" THEN amount ELSE 0 END) as expense_total,
                    SUM(CASE WHEN type = "transfer" THEN amount ELSE 0 END) as transfer_total')
                ->first();

            $calculatedBalance = ($accountBalances->income_total ?? 0) + ($accountBalances->transfer_total ?? 0) - ($accountBalances->expense_total ?? 0);

            return response()->json([
                'success' => true,
                'data' => [
                    'account' => $account,
                    'calculated_balance' => (float) $calculatedBalance,
                    'transactions' => $transactions->items(),
                    'pagination' => [
                        'current_page' => $transactions->currentPage(),
                        'last_page' => $transactions->lastPage(),
                        'per_page' => $transactions->perPage(),
                        'total' => $transactions->total(),
                    ],
                ],
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Account not found.',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve account.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}

