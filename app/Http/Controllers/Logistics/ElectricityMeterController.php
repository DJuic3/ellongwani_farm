<?php

namespace App\Http\Controllers\Logistics;

use App\Http\Controllers\Controller;
use App\Services\LogisticsService;
use App\Models\ElectricityMeter;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ElectricityMeterController extends Controller
{
    public function __construct(
        private LogisticsService $logisticsService
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Logistics/ElectricityMeters/Index', [
                'noFarm' => true,
                'meters' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['search', 'status', 'meter_type']);
        
        $baseQuery = ElectricityMeter::where('farm_id', $farmId)
            ->withCount('readings');
        
        if (!empty($filters['search'])) {
            $baseQuery->where(function ($q) use ($filters) {
                $q->where('meter_number', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('location', 'like', '%' . $filters['search'] . '%');
            });
        }

        if (!empty($filters['status'])) {
            $baseQuery->where('status', $filters['status']);
        }

        if (!empty($filters['meter_type'])) {
            $baseQuery->where('meter_type', $filters['meter_type']);
        }
        
        $meters = $baseQuery->latest()->paginate(15)->withQueryString();

        $stats = [
            'total' => ElectricityMeter::where('farm_id', $farmId)->count(),
            'active' => ElectricityMeter::where('farm_id', $farmId)->where('status', 'active')->count(),
            'by_type' => ElectricityMeter::where('farm_id', $farmId)
                ->selectRaw('meter_type, count(*) as count')
                ->groupBy('meter_type')
                ->pluck('count', 'meter_type')
                ->toArray(),
        ];

        return Inertia::render('Logistics/ElectricityMeters/Index', [
            'meters' => $meters,
            'stats' => $stats,
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Logistics/ElectricityMeters/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'meter_number' => 'required|string|max:255|unique:electricity_meters,meter_number',
            'name' => 'required|string|max:255',
            'location' => 'required|string|max:255',
            'meter_type' => 'required|in:main,sub_meter,solar,generator',
            'utility_provider' => 'nullable|string|max:255',
            'account_number' => 'nullable|string|max:255',
            'phase' => 'required|in:single,three',
            'voltage' => 'nullable|numeric|min:0',
            'amperage' => 'nullable|numeric|min:0',
            'status' => 'required|in:active,inactive,faulty',
            'installation_date' => 'nullable|date',
            'last_calibration_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }
        
        $meter = $this->logisticsService->createElectricityMeter($validated, $farmId);

        event(new DataUpdated($farmId, 'electricity_meter', ['id' => $meter->id]));

        return redirect()->route('electricity-meters.show', $meter->id)
            ->with('success', 'Electricity meter created successfully.');
    }

    public function show(ElectricityMeter $electricityMeter): Response
    {
        $electricityMeter->load([
            'farm',
            'readings' => function ($query) {
                $query->latest()->limit(12);
            },
        ]);

        return Inertia::render('Logistics/ElectricityMeters/Show', [
            'meter' => $electricityMeter,
        ]);
    }

    public function edit(ElectricityMeter $electricityMeter): Response
    {
        return Inertia::render('Logistics/ElectricityMeters/Edit', [
            'meter' => $electricityMeter,
        ]);
    }

    public function update(Request $request, ElectricityMeter $electricityMeter)
    {
        $validated = $request->validate([
            'meter_number' => 'required|string|max:255|unique:electricity_meters,meter_number,' . $electricityMeter->id,
            'name' => 'required|string|max:255',
            'location' => 'required|string|max:255',
            'meter_type' => 'required|in:main,sub_meter,solar,generator',
            'utility_provider' => 'nullable|string|max:255',
            'account_number' => 'nullable|string|max:255',
            'phase' => 'required|in:single,three',
            'voltage' => 'nullable|numeric|min:0',
            'amperage' => 'nullable|numeric|min:0',
            'status' => 'required|in:active,inactive,faulty',
            'installation_date' => 'nullable|date',
            'last_calibration_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $electricityMeter->update($validated);

        event(new DataUpdated($electricityMeter->farm_id, 'electricity_meter', ['id' => $electricityMeter->id]));

        return redirect()->route('electricity-meters.show', $electricityMeter->id)
            ->with('success', 'Electricity meter updated successfully.');
    }

    public function destroy(ElectricityMeter $electricityMeter)
    {
        $electricityMeter->delete();

        return redirect()->route('electricity-meters.index')
            ->with('success', 'Electricity meter deleted successfully.');
    }
}
