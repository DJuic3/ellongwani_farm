<?php

namespace App\Http\Controllers\Logistics;

use App\Http\Controllers\Controller;
use App\Services\LogisticsService;
use App\Models\ElectricityReading;
use App\Models\ElectricityMeter;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ElectricityReadingController extends Controller
{
    public function __construct(
        private LogisticsService $logisticsService
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Logistics/ElectricityReadings/Index', [
                'noFarm' => true,
                'readings' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['search', 'meter_id', 'payment_status']);
        
        $baseQuery = ElectricityReading::where('farm_id', $farmId)
            ->with('electricityMeter');
        
        if (!empty($filters['meter_id'])) {
            $baseQuery->where('electricity_meter_id', $filters['meter_id']);
        }

        if (!empty($filters['payment_status'])) {
            $baseQuery->where('payment_status', $filters['payment_status']);
        }
        
        $readings = $baseQuery->latest('reading_date')->paginate(15)->withQueryString();

        $meters = ElectricityMeter::where('farm_id', $farmId)->where('status', 'active')->get();

        $stats = [
            'total_readings' => ElectricityReading::where('farm_id', $farmId)->count(),
            'this_month_consumption' => ElectricityReading::where('farm_id', $farmId)
                ->whereMonth('reading_date', now()->month)
                ->whereYear('reading_date', now()->year)
                ->sum('units_consumed'),
            'this_month_cost' => ElectricityReading::where('farm_id', $farmId)
                ->whereMonth('reading_date', now()->month)
                ->whereYear('reading_date', now()->year)
                ->sum('total_bill'),
            'unpaid_bills' => ElectricityReading::where('farm_id', $farmId)
                ->where('payment_status', 'pending')
                ->count(),
        ];

        return Inertia::render('Logistics/ElectricityReadings/Index', [
            'readings' => $readings,
            'meters' => $meters,
            'stats' => $stats,
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        $farmId = request()->user()->current_farm_id;
        $meters = $farmId ? ElectricityMeter::where('farm_id', $farmId)->where('status', 'active')->get() : [];

        return Inertia::render('Logistics/ElectricityReadings/Create', [
            'meters' => $meters,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'electricity_meter_id' => 'required|exists:electricity_meters,id',
            'reading_date' => 'required|date',
            'meter_reading' => 'required|numeric|min:0',
            'cost_per_unit' => 'nullable|numeric|min:0',
            'fixed_charges' => 'nullable|numeric|min:0',
            'tax_amount' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'bill_number' => 'nullable|string|max:255',
            'bill_date' => 'nullable|date',
            'due_date' => 'nullable|date',
            'payment_status' => 'required|in:pending,paid,overdue',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }
        
        $validated['recorded_by'] = $request->user()->id;
        $reading = $this->logisticsService->recordElectricityReading($validated, $farmId);

        event(new DataUpdated($farmId, 'electricity_reading', ['id' => $reading->id]));

        return redirect()->route('electricity-readings.show', $reading->id)
            ->with('success', 'Electricity reading recorded successfully.');
    }

    public function show(ElectricityReading $electricityReading): Response
    {
        $electricityReading->load(['electricityMeter', 'recordedBy']);

        return Inertia::render('Logistics/ElectricityReadings/Show', [
            'reading' => $electricityReading,
        ]);
    }

    public function edit(ElectricityReading $electricityReading): Response
    {
        $farmId = request()->user()->current_farm_id;
        $meters = $farmId ? ElectricityMeter::where('farm_id', $farmId)->where('status', 'active')->get() : [];

        return Inertia::render('Logistics/ElectricityReadings/Edit', [
            'reading' => $electricityReading,
            'meters' => $meters,
        ]);
    }

    public function update(Request $request, ElectricityReading $electricityReading)
    {
        $validated = $request->validate([
            'electricity_meter_id' => 'required|exists:electricity_meters,id',
            'reading_date' => 'required|date',
            'meter_reading' => 'required|numeric|min:0',
            'previous_reading' => 'nullable|numeric|min:0',
            'units_consumed' => 'nullable|numeric|min:0',
            'cost_per_unit' => 'nullable|numeric|min:0',
            'total_cost' => 'nullable|numeric|min:0',
            'fixed_charges' => 'nullable|numeric|min:0',
            'tax_amount' => 'nullable|numeric|min:0',
            'total_bill' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'bill_number' => 'nullable|string|max:255',
            'bill_date' => 'nullable|date',
            'due_date' => 'nullable|date',
            'payment_status' => 'required|in:pending,paid,overdue',
            'notes' => 'nullable|string',
        ]);

        // Recalculate if needed
        if (isset($validated['previous_reading']) && isset($validated['meter_reading'])) {
            $validated['units_consumed'] = $validated['meter_reading'] - $validated['previous_reading'];
        }

        if (isset($validated['cost_per_unit']) && isset($validated['units_consumed'])) {
            $validated['total_cost'] = $validated['units_consumed'] * $validated['cost_per_unit'];
            $validated['total_bill'] = ($validated['total_cost'] ?? 0) + ($validated['fixed_charges'] ?? 0) + ($validated['tax_amount'] ?? 0);
        }

        $electricityReading->update($validated);

        event(new DataUpdated($electricityReading->farm_id, 'electricity_reading', ['id' => $electricityReading->id]));

        return redirect()->route('electricity-readings.show', $electricityReading->id)
            ->with('success', 'Electricity reading updated successfully.');
    }

    public function destroy(ElectricityReading $electricityReading)
    {
        $electricityReading->delete();

        return redirect()->route('electricity-readings.index')
            ->with('success', 'Electricity reading deleted successfully.');
    }
}
