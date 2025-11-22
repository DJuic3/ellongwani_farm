<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class PaymentController extends Controller
{
    /**
     * Get list of payments with filtering and pagination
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

            $query = Payment::where('farm_id', $farmId)
                ->with(['invoice:id,invoice_number,amount', 'financialAccount:id,account_name', 'recordedBy:id,name']);

            // Apply filters
            if ($request->has('search') && $request->search) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('reference_number', 'like', "%{$search}%")
                        ->orWhere('transaction_id', 'like', "%{$search}%")
                        ->orWhereHas('invoice', function ($iq) use ($search) {
                            $iq->where('invoice_number', 'like', "%{$search}%");
                        });
                });
            }

            if ($request->has('payment_method') && $request->payment_method) {
                $query->where('payment_method', $request->payment_method);
            }

            if ($request->has('status') && $request->status) {
                $query->where('status', $request->status);
            }

            if ($request->has('from_date') && $request->from_date) {
                $query->where('payment_date', '>=', $request->from_date);
            }

            if ($request->has('to_date') && $request->to_date) {
                $query->where('payment_date', '<=', $request->to_date);
            }

            // Get stats
            $stats = [
                'total_payments' => Payment::where('farm_id', $farmId)->count(),
                'total_amount' => (float) (Payment::where('farm_id', $farmId)->sum('amount') ?? 0),
                'completed_payments' => Payment::where('farm_id', $farmId)->where('status', 'completed')->count(),
                'pending_payments' => Payment::where('farm_id', $farmId)->where('status', 'pending')->count(),
            ];

            // Paginate
            $perPage = min($request->input('per_page', 15), 100);
            $payments = $query
                ->latest('payment_date')
                ->paginate($perPage);

            // Transform data
            $paymentsData = $payments->map(function ($payment) {
                return [
                    'id' => $payment->id,
                    'payment_date' => $payment->payment_date?->toDateString(),
                    'amount' => (float) $payment->amount,
                    'currency' => $payment->currency,
                    'payment_method' => $payment->payment_method,
                    'status' => $payment->status,
                    'transaction_id' => $payment->transaction_id,
                    'reference_number' => $payment->reference_number,
                    'invoice' => $payment->invoice ? [
                        'id' => $payment->invoice->id,
                        'invoice_number' => $payment->invoice->invoice_number,
                        'amount' => (float) $payment->invoice->amount,
                    ] : null,
                    'financial_account' => $payment->financialAccount ? [
                        'id' => $payment->financialAccount->id,
                        'name' => $payment->financialAccount->account_name,
                    ] : null,
                    'recorded_by' => $payment->recordedBy ? [
                        'id' => $payment->recordedBy->id,
                        'name' => $payment->recordedBy->name,
                    ] : null,
                    'notes' => $payment->notes,
                    'created_at' => $payment->created_at->toISOString(),
                    'updated_at' => $payment->updated_at->toISOString(),
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $paymentsData,
                'stats' => $stats,
                'pagination' => [
                    'current_page' => $payments->currentPage(),
                    'last_page' => $payments->lastPage(),
                    'per_page' => $payments->perPage(),
                    'total' => $payments->total(),
                    'from' => $payments->firstItem(),
                    'to' => $payments->lastItem(),
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve payments.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get single payment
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

            $payment = Payment::where('farm_id', $farmId)
                ->with(['invoice', 'financialAccount', 'recordedBy'])
                ->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $payment,
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Payment not found.',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve payment.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}

