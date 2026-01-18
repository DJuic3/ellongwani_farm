<?php

namespace App\Http\Controllers\Logistics;

use App\Http\Controllers\Controller;
use App\Services\LogisticsService;
use App\Models\Route;
use App\Models\Vehicle;
use App\Models\Driver;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RouteController extends Controller
{
    public function __construct(
        private LogisticsService $logisticsService
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Logistics/Routes/Index', [
                'noFarm' => true,
                'routes' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $routes = Route::where('farm_id', $farmId)
            ->with(['vehicle', 'driver'])
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Logistics/Routes/Index', [
            'routes' => $routes,
        ]);
    }

    public function create(): Response
    {
        $farmId = request()->user()->current_farm_id;
        $vehicles = $farmId ? Vehicle::where('farm_id', $farmId)->where('status', 'active')->get() : [];
        $drivers = $farmId ? Driver::where('farm_id', $farmId)->where('status', 'active')->get() : [];

        return Inertia::render('Logistics/Routes/Create', [
            'vehicles' => $vehicles,
            'drivers' => $drivers,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'origin_address' => 'required|string',
            'destination_address' => 'required|string',
            'waypoints' => 'nullable|array',
            'distance_km' => 'nullable|numeric|min:0',
            'estimated_time_minutes' => 'nullable|integer|min:0',
            'estimated_fuel_cost' => 'nullable|numeric|min:0',
            'status' => 'required|in:planned,active,completed,cancelled',
            'scheduled_date' => 'nullable|date',
            'vehicle_id' => 'nullable|exists:vehicles,id',
            'driver_id' => 'nullable|exists:drivers,id',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }
        
        $validated['created_by'] = $request->user()->id;
        $route = $this->logisticsService->createRoute($validated, $farmId);

        event(new DataUpdated($farmId, 'route', ['id' => $route->id]));

        return redirect()->route('routes.show', $route->id)
            ->with('success', 'Route created successfully.');
    }

    public function show(Route $route): Response
    {
        $route->load(['vehicle', 'driver', 'shipments']);

        return Inertia::render('Logistics/Routes/Show', [
            'route' => $route,
        ]);
    }

    public function edit(Route $route): Response
    {
        $farmId = request()->user()->current_farm_id;
        $vehicles = $farmId ? Vehicle::where('farm_id', $farmId)->where('status', 'active')->get() : [];
        $drivers = $farmId ? Driver::where('farm_id', $farmId)->where('status', 'active')->get() : [];

        return Inertia::render('Logistics/Routes/Edit', [
            'route' => $route,
            'vehicles' => $vehicles,
            'drivers' => $drivers,
        ]);
    }

    public function update(Request $request, Route $route)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'origin_address' => 'required|string',
            'destination_address' => 'required|string',
            'waypoints' => 'nullable|array',
            'distance_km' => 'nullable|numeric|min:0',
            'estimated_time_minutes' => 'nullable|integer|min:0',
            'estimated_fuel_cost' => 'nullable|numeric|min:0',
            'status' => 'required|in:planned,active,completed,cancelled',
            'scheduled_date' => 'nullable|date',
            'actual_date' => 'nullable|date',
            'vehicle_id' => 'nullable|exists:vehicles,id',
            'driver_id' => 'nullable|exists:drivers,id',
            'notes' => 'nullable|string',
        ]);

        $route->update($validated);

        event(new DataUpdated($route->farm_id, 'route', ['id' => $route->id]));

        return redirect()->route('routes.show', $route->id)
            ->with('success', 'Route updated successfully.');
    }

    public function destroy(Route $route)
    {
        $route->delete();

        return redirect()->route('routes.index')
            ->with('success', 'Route deleted successfully.');
    }
}
