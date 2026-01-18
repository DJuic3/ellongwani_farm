<?php

namespace App\Http\Controllers\Logistics;

use App\Http\Controllers\Controller;
use App\Services\LogisticsService;
use App\Models\Shipment;
use App\Models\Vehicle;
use App\Models\Driver;
use App\Models\PurchaseOrder;
use App\Models\Sale;
use App\Models\Supplier;
use App\Models\Customer;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShipmentController extends Controller
{
    public function __construct(
        private LogisticsService $logisticsService
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Logistics/Shipments/Index', [
                'noFarm' => true,
                'shipments' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['search', 'status', 'type']);
        
        $baseQuery = Shipment::where('farm_id', $farmId)
            ->with(['vehicle', 'driver', 'supplier', 'customer']);
        
        if (!empty($filters['search'])) {
            $baseQuery->where(function ($q) use ($filters) {
                $q->where('shipment_number', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('tracking_number', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('carrier', 'like', '%' . $filters['search'] . '%');
            });
        }

        if (!empty($filters['status'])) {
            $baseQuery->where('status', $filters['status']);
        }

        if (!empty($filters['type'])) {
            $baseQuery->where('type', $filters['type']);
        }
        
        $shipments = $baseQuery->latest()->paginate(15)->withQueryString();

        $stats = [
            'total' => Shipment::where('farm_id', $farmId)->count(),
            'in_transit' => Shipment::where('farm_id', $farmId)->where('status', 'in_transit')->count(),
            'pending' => Shipment::where('farm_id', $farmId)->where('status', 'pending')->count(),
            'delivered' => Shipment::where('farm_id', $farmId)->where('status', 'delivered')->count(),
        ];

        return Inertia::render('Logistics/Shipments/Index', [
            'shipments' => $shipments,
            'stats' => $stats,
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        $farmId = request()->user()->current_farm_id;
        $vehicles = $farmId ? Vehicle::where('farm_id', $farmId)->where('status', 'active')->get() : [];
        $drivers = $farmId ? Driver::where('farm_id', $farmId)->where('status', 'active')->get() : [];
        $suppliers = $farmId ? Supplier::where('farm_id', $farmId)->where('is_active', true)->get() : [];
        $customers = $farmId ? Customer::where('farm_id', $farmId)->where('is_active', true)->get() : [];
        $purchaseOrders = $farmId ? PurchaseOrder::where('farm_id', $farmId)->where('status', '!=', 'cancelled')->get() : [];
        $sales = $farmId ? Sale::where('farm_id', $farmId)->where('status', 'completed')->get() : [];

        return Inertia::render('Logistics/Shipments/Create', [
            'vehicles' => $vehicles,
            'drivers' => $drivers,
            'suppliers' => $suppliers,
            'customers' => $customers,
            'purchaseOrders' => $purchaseOrders,
            'sales' => $sales,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'type' => 'required|in:incoming,outgoing',
            'purchase_order_id' => 'nullable|exists:purchase_orders,id',
            'sale_id' => 'nullable|exists:sales,id',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'customer_id' => 'nullable|exists:customers,id',
            'vehicle_id' => 'nullable|exists:vehicles,id',
            'driver_id' => 'nullable|exists:drivers,id',
            'route_id' => 'nullable|exists:routes,id',
            'tracking_number' => 'nullable|string|max:255',
            'carrier' => 'nullable|string|max:255',
            'origin_address' => 'nullable|string',
            'destination_address' => 'required|string',
            'scheduled_date' => 'nullable|date',
            'estimated_arrival_date' => 'nullable|date',
            'status' => 'required|in:pending,preparing,in_transit,delivered,delayed,cancelled,returned',
            'shipping_cost' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'notes' => 'nullable|string',
            'items' => 'nullable|array',
            'items.*.item_name' => 'required|string|max:255',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'items.*.unit' => 'required|string|max:50',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }
        
        $validated['created_by'] = $request->user()->id;
        $shipment = $this->logisticsService->createShipment($validated, $farmId);

        event(new DataUpdated($farmId, 'shipment', ['id' => $shipment->id]));

        return redirect()->route('shipments.show', $shipment->id)
            ->with('success', 'Shipment created successfully.');
    }

    public function show(Shipment $shipment): Response
    {
        $shipment->load([
            'farm',
            'purchaseOrder',
            'sale',
            'supplier',
            'customer',
            'vehicle',
            'driver',
            'route',
            'items.inventoryItem',
            'tracking' => function ($query) {
                $query->latest();
            },
        ]);

        return Inertia::render('Logistics/Shipments/Show', [
            'shipment' => $shipment,
        ]);
    }

    public function edit(Shipment $shipment): Response
    {
        $farmId = request()->user()->current_farm_id;
        $vehicles = $farmId ? Vehicle::where('farm_id', $farmId)->where('status', 'active')->get() : [];
        $drivers = $farmId ? Driver::where('farm_id', $farmId)->where('status', 'active')->get() : [];
        $suppliers = $farmId ? Supplier::where('farm_id', $farmId)->where('is_active', true)->get() : [];
        $customers = $farmId ? Customer::where('farm_id', $farmId)->where('is_active', true)->get() : [];
        $shipment->load('items');

        return Inertia::render('Logistics/Shipments/Edit', [
            'shipment' => $shipment,
            'vehicles' => $vehicles,
            'drivers' => $drivers,
            'suppliers' => $suppliers,
            'customers' => $customers,
        ]);
    }

    public function update(Request $request, Shipment $shipment)
    {
        $validated = $request->validate([
            'type' => 'required|in:incoming,outgoing',
            'purchase_order_id' => 'nullable|exists:purchase_orders,id',
            'sale_id' => 'nullable|exists:sales,id',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'customer_id' => 'nullable|exists:customers,id',
            'vehicle_id' => 'nullable|exists:vehicles,id',
            'driver_id' => 'nullable|exists:drivers,id',
            'route_id' => 'nullable|exists:routes,id',
            'tracking_number' => 'nullable|string|max:255',
            'carrier' => 'nullable|string|max:255',
            'origin_address' => 'nullable|string',
            'destination_address' => 'required|string',
            'scheduled_date' => 'nullable|date',
            'actual_departure_date' => 'nullable|date',
            'estimated_arrival_date' => 'nullable|date',
            'actual_arrival_date' => 'nullable|date',
            'status' => 'required|in:pending,preparing,in_transit,delivered,delayed,cancelled,returned',
            'shipping_cost' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'notes' => 'nullable|string',
        ]);

        $shipment->update($validated);

        event(new DataUpdated($shipment->farm_id, 'shipment', ['id' => $shipment->id]));

        return redirect()->route('shipments.show', $shipment->id)
            ->with('success', 'Shipment updated successfully.');
    }

    public function destroy(Shipment $shipment)
    {
        $shipment->delete();

        return redirect()->route('shipments.index')
            ->with('success', 'Shipment deleted successfully.');
    }
}
