<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class TransactionController extends Controller
{
    /**
     * Get list of transactions with filtering and pagination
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

            $query = Transaction::where('farm_id', $farmId)
                ->with(['financialAccount:id,account_name,account_type', 'supplier:id,name', 'customer:id,name']);

            // Apply filters
            if ($request->has('search') && $request->search) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('description', 'like', "%{$search}%")
                        ->orWhere('reference_number', 'like', "%{$search}%")
                        ->orWhereHas('supplier', function ($sq) use ($search) {
                            $sq->where('name', 'like', "%{$search}%");
                        })
                        ->orWhereHas('customer', function ($cq) use ($search) {
                            $cq->where('name', 'like', "%{$search}%");
                        });
                });
            }

            if ($request->has('type') && $request->type) {
                $query->where('type', $request->type);
            }

            if ($request->has('category') && $request->category) {
                $query->where('category', $request->category);
            }

            if ($request->has('from_date') && $request->from_date) {
                $query->where('transaction_date', '>=', $request->from_date);
            }

            if ($request->has('to_date') && $request->to_date) {
                $query->where('transaction_date', '<=', $request->to_date);
            }

            // Get summary stats
            $summaryQuery = Transaction::where('farm_id', $farmId);
            $income = (clone $summaryQuery)->where('type', 'income')->sum('amount');
            $expenses = (clone $summaryQuery)->where('type', 'expense')->sum('amount');
            $profit = $income - $expenses;

            // Paginate
            $perPage = min($request->input('per_page', 20), 100);
            $transactions = $query
                ->latest('transaction_date')
                ->latest('created_at')
                ->paginate($perPage);

            // Transform data
            $transactionsData = $transactions->map(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'transaction_date' => $transaction->transaction_date?->toDateString(),
                    'type' => $transaction->type,
                    'category' => $transaction->category,
                    'description' => $transaction->description,
                    'amount' => (float) $transaction->amount,
                    'currency' => $transaction->currency,
                    'payment_method' => $transaction->payment_method,
                    'reference_number' => $transaction->reference_number,
                    'financial_account' => $transaction->financialAccount ? [
                        'id' => $transaction->financialAccount->id,
                        'name' => $transaction->financialAccount->account_name,
                        'type' => $transaction->financialAccount->account_type,
                    ] : null,
                    'supplier' => $transaction->supplier ? [
                        'id' => $transaction->supplier->id,
                        'name' => $transaction->supplier->name,
                    ] : null,
                    'customer' => $transaction->customer ? [
                        'id' => $transaction->customer->id,
                        'name' => $transaction->customer->name,
                    ] : null,
                    'notes' => $transaction->notes,
                    'created_at' => $transaction->created_at->toISOString(),
                    'updated_at' => $transaction->updated_at->toISOString(),
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $transactionsData,
                'summary' => [
                    'total_income' => (float) $income,
                    'total_expenses' => (float) $expenses,
                    'net_profit' => (float) $profit,
                ],
                'pagination' => [
                    'current_page' => $transactions->currentPage(),
                    'last_page' => $transactions->lastPage(),
                    'per_page' => $transactions->perPage(),
                    'total' => $transactions->total(),
                    'from' => $transactions->firstItem(),
                    'to' => $transactions->lastItem(),
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve transactions.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get single transaction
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

            $transaction = Transaction::where('farm_id', $farmId)
                ->with(['financialAccount', 'supplier', 'customer'])
                ->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $transaction,
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Transaction not found.',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve transaction.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}

