<?php

namespace App\Http\Controllers\Logistics;

use App\Http\Controllers\Controller;
use App\Models\FuelRecord;
use App\Models\Vehicle;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FuelRecordController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Logistics/FuelRecords/Index', [
                'noFarm' => true,
                'fuelRecords' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $fuelRecords = FuelRecord::where('farm_id', $farmId)
            ->with('vehicle')
            ->latest('refuel_date')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Logistics/FuelRecords/Index', [
            'fuelRecords' => $fuelRecords,
        ]);
    }

    public function create(): Response
    {
        $farmId = request()->user()->current_farm_id;
        $vehicles = $farmId ? Vehicle::where('farm_id', $farmId)->where('status', 'active')->get() : [];

        return Inertia::render('Logistics/FuelRecords/Create', [
            'vehicles' => $vehicles,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'vehicle_id' => 'required|exists:vehicles,id',
            'refuel_date' => 'required|date',
            'fuel_station' => 'nullable|string|max:255',
            'quantity' => 'required|numeric|min:0.01',
            'unit' => 'required|string|max:20',
            'price_per_unit' => 'required|numeric|min:0',
            'total_cost' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'odometer_reading' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        if (!isset($validated['total_cost'])) {
            $validated['total_cost'] = $validated['quantity'] * $validated['price_per_unit'];
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;

        $fuelRecord = FuelRecord::create($validated);

        event(new DataUpdated($farmId, 'fuel_record', ['id' => $fuelRecord->id]));

        return redirect()->route('fuel-records.index')
            ->with('success', 'Fuel record created successfully.');
    }

    public function show(FuelRecord $fuelRecord): Response
    {
        $fuelRecord->load(['vehicle', 'recordedBy']);

        return Inertia::render('Logistics/FuelRecords/Show', [
            'fuelRecord' => $fuelRecord,
        ]);
    }

    public function edit(FuelRecord $fuelRecord): Response
    {
        $farmId = request()->user()->current_farm_id;
        $vehicles = $farmId ? Vehicle::where('farm_id', $farmId)->where('status', 'active')->get() : [];

        return Inertia::render('Logistics/FuelRecords/Edit', [
            'fuelRecord' => $fuelRecord,
            'vehicles' => $vehicles,
        ]);
    }

    public function update(Request $request, FuelRecord $fuelRecord)
    {
        $validated = $request->validate([
            'vehicle_id' => 'required|exists:vehicles,id',
            'refuel_date' => 'required|date',
            'fuel_station' => 'nullable|string|max:255',
            'quantity' => 'required|numeric|min:0.01',
            'unit' => 'required|string|max:20',
            'price_per_unit' => 'required|numeric|min:0',
            'total_cost' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'odometer_reading' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        if (!isset($validated['total_cost'])) {
            $validated['total_cost'] = $validated['quantity'] * $validated['price_per_unit'];
        }

        $fuelRecord->update($validated);

        event(new DataUpdated($fuelRecord->farm_id, 'fuel_record', ['id' => $fuelRecord->id]));

        return redirect()->route('fuel-records.index')
            ->with('success', 'Fuel record updated successfully.');
    }

    public function destroy(FuelRecord $fuelRecord)
    {
        $farmId = $fuelRecord->farm_id;
        $fuelRecord->delete();

        event(new DataUpdated($farmId, 'fuel_record', ['id' => $fuelRecord->id]));

        return redirect()->route('fuel-records.index')
            ->with('success', 'Fuel record deleted successfully.');
    }
}
