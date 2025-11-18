<?php

namespace App\Http\Controllers\Suppliers;

use App\Http\Controllers\Controller;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Supplier;
use App\Models\SupplierContract;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;

class PurchaseOrderController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Suppliers/PurchaseOrders/Index', [
                'noFarm' => true,
                'purchaseOrders' => [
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
        
        $purchaseOrders = PurchaseOrder::where('farm_id', $farmId)
            ->with(['supplier', 'contract'])
            ->latest()
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_orders' => PurchaseOrder::where('farm_id', $farmId)->count(),
            'pending_orders' => PurchaseOrder::where('farm_id', $farmId)->where('status', 'pending')->count(),
            'completed_orders' => PurchaseOrder::where('farm_id', $farmId)->where('status', 'completed')->count(),
            'cancelled_orders' => PurchaseOrder::where('farm_id', $farmId)->where('status', 'cancelled')->count(),
        ];

        return Inertia::render('Suppliers/PurchaseOrders/Index', [
            'purchaseOrders' => $purchaseOrders,
            'stats' => $stats,
        ]);
    }

    public function create(): Response
    {
        $farmId = request()->user()->current_farm_id;
        $suppliers = $farmId ? Supplier::where('farm_id', $farmId)->where('is_active', true)->orderBy('name')->get() : [];
        $contracts = $farmId ? SupplierContract::where('farm_id', $farmId)->where('status', 'active')->orderBy('title')->get() : [];

        return Inertia::render('Suppliers/PurchaseOrders/Create', [
            'suppliers' => $suppliers,
            'contracts' => $contracts,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'supplier_contract_id' => 'nullable|exists:supplier_contracts,id',
            'order_date' => 'required|date',
            'expected_delivery_date' => 'nullable|date|after:order_date',
            'status' => 'required|in:draft,pending,approved,ordered,in_transit,delivered,cancelled,completed',
            'priority' => 'required|in:low,normal,high,urgent',
            'delivery_address' => 'nullable|string',
            'notes' => 'nullable|string',
            'subtotal' => 'required|numeric|min:0',
            'tax_amount' => 'nullable|numeric|min:0',
            'shipping_cost' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'items' => 'required|array|min:1',
            'items.*.item_name' => 'required|string|max:255',
            'items.*.description' => 'nullable|string',
            'items.*.sku' => 'nullable|string|max:255',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'items.*.unit' => 'required|string|max:50',
            'items.*.unit_price' => 'required|numeric|min:0',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        // Auto-generate order number
        $orderNumber = 'PO-' . strtoupper(Str::random(8));
        while (PurchaseOrder::where('order_number', $orderNumber)->exists()) {
            $orderNumber = 'PO-' . strtoupper(Str::random(8));
        }

        return DB::transaction(function () use ($validated, $farmId, $orderNumber, $request) {
            $validated['farm_id'] = $farmId;
            $validated['order_number'] = $orderNumber;
            $validated['created_by'] = $request->user()->id;
            
            // Calculate total
            $items = $validated['items'];
            unset($validated['items']);
            $validated['total_amount'] = $validated['subtotal'] + ($validated['tax_amount'] ?? 0) + ($validated['shipping_cost'] ?? 0);
            
            $purchaseOrder = PurchaseOrder::create($validated);

            // Create items
            foreach ($items as $item) {
                $item['total_price'] = $item['quantity'] * $item['unit_price'];
                $purchaseOrder->items()->create($item);
            }

            event(new DataUpdated($farmId, 'purchase_order', ['id' => $purchaseOrder->id]));

            return redirect()->route('purchase-orders.show', $purchaseOrder->id)
                ->with('success', 'Purchase order created successfully.');
        });
    }

    public function show(PurchaseOrder $purchaseOrder): Response
    {
        $purchaseOrder->load(['supplier', 'contract', 'items', 'approvedBy', 'createdBy']);

        return Inertia::render('Suppliers/PurchaseOrders/Show', [
            'purchaseOrder' => $purchaseOrder,
        ]);
    }

    public function edit(PurchaseOrder $purchaseOrder): Response
    {
        $farmId = request()->user()->current_farm_id;
        $suppliers = $farmId ? Supplier::where('farm_id', $farmId)->where('is_active', true)->orderBy('name')->get() : [];
        $contracts = $farmId ? SupplierContract::where('farm_id', $farmId)->where('status', 'active')->orderBy('title')->get() : [];
        $purchaseOrder->load('items');

        return Inertia::render('Suppliers/PurchaseOrders/Edit', [
            'purchaseOrder' => $purchaseOrder,
            'suppliers' => $suppliers,
            'contracts' => $contracts,
        ]);
    }

    public function update(Request $request, PurchaseOrder $purchaseOrder)
    {
        $validated = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'supplier_contract_id' => 'nullable|exists:supplier_contracts,id',
            'order_date' => 'required|date',
            'expected_delivery_date' => 'nullable|date|after:order_date',
            'status' => 'required|in:draft,pending,approved,ordered,in_transit,delivered,cancelled,completed',
            'priority' => 'required|in:low,normal,high,urgent',
            'delivery_address' => 'nullable|string',
            'notes' => 'nullable|string',
            'subtotal' => 'required|numeric|min:0',
            'tax_amount' => 'nullable|numeric|min:0',
            'shipping_cost' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'items' => 'required|array|min:1',
            'items.*.item_name' => 'required|string|max:255',
            'items.*.description' => 'nullable|string',
            'items.*.sku' => 'nullable|string|max:255',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'items.*.unit' => 'required|string|max:50',
            'items.*.unit_price' => 'required|numeric|min:0',
        ]);

        return DB::transaction(function () use ($validated, $purchaseOrder) {
            // Calculate total
            $items = $validated['items'];
            unset($validated['items']);
            $validated['total_amount'] = $validated['subtotal'] + ($validated['tax_amount'] ?? 0) + ($validated['shipping_cost'] ?? 0);
            
            $purchaseOrder->update($validated);

            // Delete existing items and create new ones
            $purchaseOrder->items()->delete();
            foreach ($items as $item) {
                $item['total_price'] = $item['quantity'] * $item['unit_price'];
                $purchaseOrder->items()->create($item);
            }

            event(new DataUpdated($purchaseOrder->farm_id, 'purchase_order', ['id' => $purchaseOrder->id]));

            return redirect()->route('purchase-orders.show', $purchaseOrder->id)
                ->with('success', 'Purchase order updated successfully.');
        });
    }

    public function destroy(PurchaseOrder $purchaseOrder)
    {
        $purchaseOrder->delete();

        return redirect()->route('purchase-orders.index')
            ->with('success', 'Purchase order deleted successfully.');
    }
}
