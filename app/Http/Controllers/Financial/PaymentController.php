<?php

namespace App\Http\Controllers\Financial;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Invoice;
use App\Models\FinancialAccount;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Financial/Payments/Index', [
                'noFarm' => true,
                'payments' => [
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
        
        $payments = Payment::where('farm_id', $farmId)
            ->with(['invoice', 'financialAccount'])
            ->latest('payment_date')
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_payments' => Payment::where('farm_id', $farmId)->count(),
            'total_amount' => Payment::where('farm_id', $farmId)->sum('amount'),
            'completed_payments' => Payment::where('farm_id', $farmId)
                ->where('status', 'completed')
                ->count(),
            'pending_payments' => Payment::where('farm_id', $farmId)
                ->where('status', 'pending')
                ->count(),
            'by_method' => Payment::where('farm_id', $farmId)
                ->selectRaw('payment_method, count(*) as count')
                ->groupBy('payment_method')
                ->pluck('count', 'payment_method')
                ->toArray(),
        ];

        return Inertia::render('Financial/Payments/Index', [
            'payments' => $payments,
            'stats' => $stats,
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('payments.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Financial/Payments/Create', [
            'invoices' => Invoice::where('farm_id', $farmId)->get(),
            'accounts' => FinancialAccount::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'invoice_id' => 'nullable|exists:invoices,id',
            'financial_account_id' => 'nullable|exists:financial_accounts,id',
            'payment_date' => 'required|date',
            'amount' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'payment_method' => 'required|in:cash,check,card,bank_transfer,mobile_money,stripe,paypal,other',
            'transaction_id' => 'nullable|string|max:255',
            'status' => 'required|in:pending,completed,failed,refunded',
            'reference_number' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;
        $payment = Payment::create($validated);

        event(new DataUpdated($farmId, 'payment', ['id' => $payment->id]));

        return redirect()->route('payments.show', $payment->id)
            ->with('success', 'Payment created successfully.');
    }

    public function show(Payment $payment): Response
    {
        $payment->load(['invoice', 'financialAccount', 'recordedBy']);

        return Inertia::render('Financial/Payments/Show', [
            'payment' => $payment,
        ]);
    }

    public function edit(Payment $payment): Response
    {
        $payment->load(['invoice', 'financialAccount']);
        
        return Inertia::render('Financial/Payments/Edit', [
            'payment' => $payment,
            'invoices' => Invoice::where('farm_id', $payment->farm_id)->get(),
            'accounts' => FinancialAccount::where('farm_id', $payment->farm_id)->get(),
        ]);
    }

    public function update(Request $request, Payment $payment)
    {
        $validated = $request->validate([
            'invoice_id' => 'nullable|exists:invoices,id',
            'financial_account_id' => 'nullable|exists:financial_accounts,id',
            'payment_date' => 'required|date',
            'amount' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'payment_method' => 'required|in:cash,check,card,bank_transfer,mobile_money,stripe,paypal,other',
            'transaction_id' => 'nullable|string|max:255',
            'status' => 'required|in:pending,completed,failed,refunded',
            'reference_number' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $payment->update($validated);

        event(new DataUpdated($payment->farm_id, 'payment', ['id' => $payment->id]));

        return redirect()->route('payments.show', $payment->id)
            ->with('success', 'Payment updated successfully.');
    }

    public function destroy(Payment $payment)
    {
        $payment->delete();

        return redirect()->route('payments.index')
            ->with('success', 'Payment deleted successfully.');
    }
}
