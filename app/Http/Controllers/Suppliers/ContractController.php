<?php

namespace App\Http\Controllers\Suppliers;

use App\Http\Controllers\Controller;
use App\Models\SupplierContract;
use App\Models\Supplier;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Str;

class ContractController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Suppliers/Contracts/Index', [
                'noFarm' => true,
                'contracts' => [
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
        
        $contracts = SupplierContract::where('farm_id', $farmId)
            ->with('supplier')
            ->latest()
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_contracts' => SupplierContract::where('farm_id', $farmId)->count(),
            'active_contracts' => SupplierContract::where('farm_id', $farmId)->where('status', 'active')->count(),
            'expired_contracts' => SupplierContract::where('farm_id', $farmId)->where('status', 'expired')->count(),
            'draft_contracts' => SupplierContract::where('farm_id', $farmId)->where('status', 'draft')->count(),
        ];

        return Inertia::render('Suppliers/Contracts/Index', [
            'contracts' => $contracts,
            'stats' => $stats,
        ]);
    }

    public function create(): Response
    {
        $farmId = request()->user()->current_farm_id;
        $suppliers = $farmId ? Supplier::where('farm_id', $farmId)->where('is_active', true)->orderBy('name')->get() : [];

        return Inertia::render('Suppliers/Contracts/Create', [
            'suppliers' => $suppliers,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after:start_date',
            'status' => 'required|in:draft,active,expired,terminated,renewed',
            'contract_type' => 'required|in:supply,service,maintenance,exclusive,other',
            'total_value' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'terms_conditions' => 'nullable|string',
            'payment_terms' => 'nullable|string',
            'renewal_period_months' => 'nullable|integer|min:1',
            'renewal_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        // Auto-generate contract number
        $contractNumber = 'CONTRACT-' . strtoupper(Str::random(8));
        while (SupplierContract::where('contract_number', $contractNumber)->exists()) {
            $contractNumber = 'CONTRACT-' . strtoupper(Str::random(8));
        }

        $validated['farm_id'] = $farmId;
        $validated['contract_number'] = $contractNumber;
        $validated['created_by'] = $request->user()->id;
        $contract = SupplierContract::create($validated);

        event(new DataUpdated($farmId, 'contract', ['id' => $contract->id]));

        return redirect()->route('contracts.show', $contract->id)
            ->with('success', 'Contract created successfully.');
    }

    public function show(SupplierContract $contract): Response
    {
        $contract->load(['supplier', 'createdBy', 'purchaseOrders']);

        return Inertia::render('Suppliers/Contracts/Show', [
            'contract' => $contract,
        ]);
    }

    public function edit(SupplierContract $contract): Response
    {
        $farmId = request()->user()->current_farm_id;
        $suppliers = $farmId ? Supplier::where('farm_id', $farmId)->where('is_active', true)->orderBy('name')->get() : [];

        return Inertia::render('Suppliers/Contracts/Edit', [
            'contract' => $contract,
            'suppliers' => $suppliers,
        ]);
    }

    public function update(Request $request, SupplierContract $contract)
    {
        $validated = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after:start_date',
            'status' => 'required|in:draft,active,expired,terminated,renewed',
            'contract_type' => 'required|in:supply,service,maintenance,exclusive,other',
            'total_value' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'terms_conditions' => 'nullable|string',
            'payment_terms' => 'nullable|string',
            'renewal_period_months' => 'nullable|integer|min:1',
            'renewal_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $contract->update($validated);

        event(new DataUpdated($contract->farm_id, 'contract', ['id' => $contract->id]));

        return redirect()->route('contracts.show', $contract->id)
            ->with('success', 'Contract updated successfully.');
    }

    public function destroy(SupplierContract $contract)
    {
        $contract->delete();

        return redirect()->route('contracts.index')
            ->with('success', 'Contract deleted successfully.');
    }
}
