<?php

namespace App\Http\Controllers\Logistics;

use App\Http\Controllers\Controller;
use App\Models\VehicleMaintenance;
use App\Models\Vehicle;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VehicleMaintenanceController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Logistics/VehicleMaintenance/Index', [
                'noFarm' => true,
                'maintenanceRecords' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $maintenanceRecords = VehicleMaintenance::where('farm_id', $farmId)
            ->with('vehicle')
            ->latest('scheduled_date')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Logistics/VehicleMaintenance/Index', [
            'maintenanceRecords' => $maintenanceRecords,
        ]);
    }

    public function create(): Response
    {
        $farmId = request()->user()->current_farm_id;
        $vehicles = $farmId ? Vehicle::where('farm_id', $farmId)->get() : [];

        return Inertia::render('Logistics/VehicleMaintenance/Create', [
            'vehicles' => $vehicles,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'vehicle_id' => 'required|exists:vehicles,id',
            'title' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'description' => 'nullable|string',
            'scheduled_date' => 'required|date',
            'completed_date' => 'nullable|date|after_or_equal:scheduled_date',
            'status' => 'required|in:scheduled,in_progress,completed,cancelled',
            'cost' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'next_service_date' => 'nullable|date',
            'odometer_reading' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;

        $maintenance = VehicleMaintenance::create($validated);

        event(new DataUpdated($farmId, 'vehicle_maintenance', ['id' => $maintenance->id]));

        return redirect()->route('vehicle-maintenance.index')
            ->with('success', 'Maintenance record created successfully.');
    }

    public function show(VehicleMaintenance $vehicleMaintenance): Response
    {
        $vehicleMaintenance->load(['vehicle', 'recordedBy']);

        return Inertia::render('Logistics/VehicleMaintenance/Show', [
            'maintenance' => $vehicleMaintenance,
        ]);
    }

    public function edit(VehicleMaintenance $vehicleMaintenance): Response
    {
        $farmId = request()->user()->current_farm_id;
        $vehicles = $farmId ? Vehicle::where('farm_id', $farmId)->get() : [];

        return Inertia::render('Logistics/VehicleMaintenance/Edit', [
            'maintenance' => $vehicleMaintenance,
            'vehicles' => $vehicles,
        ]);
    }

    public function update(Request $request, VehicleMaintenance $vehicleMaintenance)
    {
        $validated = $request->validate([
            'vehicle_id' => 'required|exists:vehicles,id',
            'title' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'description' => 'nullable|string',
            'scheduled_date' => 'required|date',
            'completed_date' => 'nullable|date|after_or_equal:scheduled_date',
            'status' => 'required|in:scheduled,in_progress,completed,cancelled',
            'cost' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'next_service_date' => 'nullable|date',
            'odometer_reading' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        $vehicleMaintenance->update($validated);

        event(new DataUpdated($vehicleMaintenance->farm_id, 'vehicle_maintenance', ['id' => $vehicleMaintenance->id]));

        return redirect()->route('vehicle-maintenance.index')
            ->with('success', 'Maintenance record updated successfully.');
    }

    public function destroy(VehicleMaintenance $vehicleMaintenance)
    {
        $farmId = $vehicleMaintenance->farm_id;
        $vehicleMaintenance->delete();

        event(new DataUpdated($farmId, 'vehicle_maintenance', ['id' => $vehicleMaintenance->id]));

        return redirect()->route('vehicle-maintenance.index')
            ->with('success', 'Maintenance record deleted successfully.');
    }
}
