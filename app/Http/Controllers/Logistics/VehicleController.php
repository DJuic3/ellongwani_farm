<?php

namespace App\Http\Controllers\Logistics;

use App\Http\Controllers\Controller;
use App\Services\LogisticsService;
use App\Models\Vehicle;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VehicleController extends Controller
{
    public function __construct(
        private LogisticsService $logisticsService
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Logistics/Vehicles/Index', [
                'noFarm' => true,
                'vehicles' => [
                    'data' => [],
                    'current_page' => 1,
                    'total' => 0,
                ],
            ]);
        }
        
        $filters = $request->only(['search', 'status', 'type']);
        
        $baseQuery = Vehicle::where('farm_id', $farmId);
        
        if (!empty($filters['search'])) {
            $baseQuery->where(function ($q) use ($filters) {
                $q->where('name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('vehicle_number', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('license_plate', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('make', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('model', 'like', '%' . $filters['search'] . '%');
            });
        }

        if (!empty($filters['status'])) {
            $baseQuery->where('status', $filters['status']);
        }

        if (!empty($filters['type'])) {
            $baseQuery->where('type', $filters['type']);
        }
        
        $vehicles = $baseQuery->latest()->paginate(15)->withQueryString();

        $stats = [
            'total' => Vehicle::where('farm_id', $farmId)->count(),
            'active' => Vehicle::where('farm_id', $farmId)->where('status', 'active')->count(),
            'in_maintenance' => Vehicle::where('farm_id', $farmId)->where('status', 'maintenance')->count(),
            'by_type' => Vehicle::where('farm_id', $farmId)
                ->selectRaw('type, count(*) as count')
                ->groupBy('type')
                ->pluck('count', 'type')
                ->toArray(),
        ];

        return Inertia::render('Logistics/Vehicles/Index', [
            'vehicles' => $vehicles,
            'stats' => $stats,
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Logistics/Vehicles/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:truck,van,trailer,tractor,car,motorcycle,other',
            'make' => 'nullable|string|max:255',
            'model' => 'nullable|string|max:255',
            'year' => 'nullable|integer|min:1900|max:' . (date('Y') + 1),
            'vin' => 'nullable|string|max:255|unique:vehicles,vin',
            'license_plate' => 'nullable|string|max:255',
            'registration_expiry' => 'nullable|date',
            'insurance_policy_number' => 'nullable|string|max:255',
            'insurance_expiry' => 'nullable|date',
            'fuel_type' => 'required|in:petrol,diesel,electric,hybrid,lpg,other',
            'fuel_capacity' => 'nullable|numeric|min:0',
            'load_capacity' => 'nullable|numeric|min:0',
            'load_capacity_unit' => 'nullable|string|max:10',
            'odometer_reading' => 'nullable|integer|min:0',
            'status' => 'required|in:active,maintenance,retired,sold',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }
        
        $vehicle = $this->logisticsService->createVehicle($validated, $farmId);

        event(new DataUpdated($farmId, 'vehicle', ['id' => $vehicle->id]));

        return redirect()->route('vehicles.show', $vehicle->id)
            ->with('success', 'Vehicle created successfully.');
    }

    public function show(Vehicle $vehicle): Response
    {
        $vehicle->load([
            'farm',
            'shipments' => function ($query) {
                $query->latest()->limit(10);
            },
            'routes' => function ($query) {
                $query->latest()->limit(10);
            },
            'fuelRecords' => function ($query) {
                $query->latest()->limit(10);
            },
            'maintenanceRecords' => function ($query) {
                $query->latest()->limit(10);
            },
        ]);

        return Inertia::render('Logistics/Vehicles/Show', [
            'vehicle' => $vehicle,
        ]);
    }

    public function edit(Vehicle $vehicle): Response
    {
        return Inertia::render('Logistics/Vehicles/Edit', [
            'vehicle' => $vehicle,
        ]);
    }

    public function update(Request $request, Vehicle $vehicle)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:truck,van,trailer,tractor,car,motorcycle,other',
            'make' => 'nullable|string|max:255',
            'model' => 'nullable|string|max:255',
            'year' => 'nullable|integer|min:1900|max:' . (date('Y') + 1),
            'vin' => 'nullable|string|max:255|unique:vehicles,vin,' . $vehicle->id,
            'license_plate' => 'nullable|string|max:255',
            'registration_expiry' => 'nullable|date',
            'insurance_policy_number' => 'nullable|string|max:255',
            'insurance_expiry' => 'nullable|date',
            'fuel_type' => 'required|in:petrol,diesel,electric,hybrid,lpg,other',
            'fuel_capacity' => 'nullable|numeric|min:0',
            'load_capacity' => 'nullable|numeric|min:0',
            'load_capacity_unit' => 'nullable|string|max:10',
            'odometer_reading' => 'nullable|integer|min:0',
            'status' => 'required|in:active,maintenance,retired,sold',
            'notes' => 'nullable|string',
        ]);

        $vehicle->update($validated);

        event(new DataUpdated($vehicle->farm_id, 'vehicle', ['id' => $vehicle->id]));

        return redirect()->route('vehicles.show', $vehicle->id)
            ->with('success', 'Vehicle updated successfully.');
    }

    public function destroy(Vehicle $vehicle)
    {
        $vehicle->delete();

        return redirect()->route('vehicles.index')
            ->with('success', 'Vehicle deleted successfully.');
    }
}
