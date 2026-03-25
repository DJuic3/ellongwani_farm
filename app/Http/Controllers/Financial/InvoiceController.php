<?php

namespace App\Http\Controllers\Financial;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Customer;
use App\Models\Supplier;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Str;

class InvoiceController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Financial/Invoices/Index', [
                'noFarm' => true,
                'invoices' => [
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
        
        $filters = $request->only(['search', 'type', 'status', 'from_date', 'to_date']);
        
        $baseQuery = Invoice::where('farm_id', $farmId)
            ->with(['customer', 'supplier']);
        
        $filteredQuery = $this->applyFilters(clone $baseQuery, $filters);
        
        $invoices = $filteredQuery
            ->latest('invoice_date')
            ->paginate(15)
            ->withQueryString();

        // Calculate stats from base query (unfiltered)
        $stats = [
            'total_invoices' => Invoice::where('farm_id', $farmId)->count(),
            'total_amount' => (float) (Invoice::where('farm_id', $farmId)->sum('total_amount') ?? 0),
            'paid_invoices' => Invoice::where('farm_id', $farmId)
                ->where('status', 'paid')
                ->count(),
            'unpaid_invoices' => Invoice::where('farm_id', $farmId)
                ->whereIn('status', ['sent', 'partial', 'overdue'])
                ->count(),
            'by_status' => Invoice::where('farm_id', $farmId)
                ->selectRaw('status, count(*) as count')
                ->groupBy('status')
                ->pluck('count', 'status')
                ->toArray(),
        ];

        return Inertia::render('Financial/Invoices/Index', [
            'invoices' => $invoices,
            'stats' => $stats,
            'filters' => $filters,
            'typeOptions' => [
                ['value' => 'sales', 'label' => 'Sales'],
                ['value' => 'purchase', 'label' => 'Purchase'],
            ],
            'statusOptions' => [
                ['value' => 'draft', 'label' => 'Draft'],
                ['value' => 'sent', 'label' => 'Sent'],
                ['value' => 'paid', 'label' => 'Paid'],
                ['value' => 'partial', 'label' => 'Partial'],
                ['value' => 'overdue', 'label' => 'Overdue'],
                ['value' => 'cancelled', 'label' => 'Cancelled'],
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('invoices.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Financial/Invoices/Create', [
            'customers' => Customer::where('farm_id', $farmId)->get(),
            'suppliers' => Supplier::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'type' => 'required|in:sales,purchase',
            'invoice_date' => 'required|date',
            'due_date' => 'nullable|date|after_or_equal:invoice_date',
            'subtotal' => 'required|numeric|min:0',
            'tax_amount' => 'nullable|numeric|min:0',
            'discount_amount' => 'nullable|numeric|min:0',
            'total_amount' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'status' => 'required|in:draft,sent,paid,partial,overdue,cancelled',
            'notes' => 'nullable|string',
            'line_items' => 'nullable|array',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        // Auto-generate invoice number
        $invoiceNumber = 'INV-' . strtoupper(Str::random(8));
        while (Invoice::where('invoice_number', $invoiceNumber)->exists()) {
            $invoiceNumber = 'INV-' . strtoupper(Str::random(8));
        }

        // Prevent null DB writes for non-nullable numeric columns
        $validated['tax_amount'] = $validated['tax_amount'] ?? 0;
        $validated['discount_amount'] = $validated['discount_amount'] ?? 0;
        $validated['farm_id'] = $farmId;
        $validated['invoice_number'] = $invoiceNumber;
        $invoice = Invoice::create($validated);

        event(new DataUpdated($farmId, 'invoice', ['id' => $invoice->id]));

        return redirect()->route('invoices.show', $invoice->id)
            ->with('success', 'Invoice created successfully.');
    }

    public function show(Invoice $invoice): Response
    {
        $invoice->load(['customer', 'supplier', 'payments']);

        return Inertia::render('Financial/Invoices/Show', [
            'invoice' => $invoice,
        ]);
    }

    public function edit(Invoice $invoice): Response
    {
        $invoice->load(['customer', 'supplier']);
        
        return Inertia::render('Financial/Invoices/Edit', [
            'invoice' => $invoice,
            'customers' => Customer::where('farm_id', $invoice->farm_id)->get(),
            'suppliers' => Supplier::where('farm_id', $invoice->farm_id)->get(),
        ]);
    }

    public function update(Request $request, Invoice $invoice)
    {
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'type' => 'required|in:sales,purchase',
            'invoice_date' => 'required|date',
            'due_date' => 'nullable|date|after_or_equal:invoice_date',
            'subtotal' => 'required|numeric|min:0',
            'tax_amount' => 'nullable|numeric|min:0',
            'discount_amount' => 'nullable|numeric|min:0',
            'total_amount' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'status' => 'required|in:draft,sent,paid,partial,overdue,cancelled',
            'notes' => 'nullable|string',
            'line_items' => 'nullable|array',
        ]);

        // Prevent null DB writes for non-nullable numeric columns
        $validated['tax_amount'] = $validated['tax_amount'] ?? 0;
        $validated['discount_amount'] = $validated['discount_amount'] ?? 0;
        $invoice->update($validated);

        event(new DataUpdated($invoice->farm_id, 'invoice', ['id' => $invoice->id]));

        return redirect()->route('invoices.show', $invoice->id)
            ->with('success', 'Invoice updated successfully.');
    }

    public function destroy(Invoice $invoice)
    {
        $invoice->delete();

        return redirect()->route('invoices.index')
            ->with('success', 'Invoice deleted successfully.');
    }

    private function applyFilters($query, array $filters)
    {
        if (!empty($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('invoice_number', 'like', '%' . $filters['search'] . '%')
                  ->orWhereHas('customer', function ($cq) use ($filters) {
                      $cq->where('name', 'like', '%' . $filters['search'] . '%');
                  })
                  ->orWhereHas('supplier', function ($sq) use ($filters) {
                      $sq->where('name', 'like', '%' . $filters['search'] . '%');
                  });
            });
        }

        if (!empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['from_date'])) {
            $query->where('invoice_date', '>=', $filters['from_date']);
        }

        if (!empty($filters['to_date'])) {
            $query->where('invoice_date', '<=', $filters['to_date']);
        }

        return $query;
    }
}
