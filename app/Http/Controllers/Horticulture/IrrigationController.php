<?php

namespace App\Http\Controllers\Horticulture;

use App\Http\Controllers\Controller;
use App\Models\IrrigationRecord;
use App\Models\Crop;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IrrigationController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Horticulture/Irrigation/Index', [
                'noFarm' => true,
                'irrigationRecords' => [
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
        
        $filters = $request->only(['search', 'crop_id', 'irrigation_method', 'irrigation_status', 'from_date', 'to_date']);
        
        $baseQuery = IrrigationRecord::where('farm_id', $farmId)
            ->with(['crop', 'recordedBy']);
        
        $filteredQuery = $this->applyFilters(clone $baseQuery, $filters);
        
        $irrigationRecords = $filteredQuery
            ->latest('irrigation_date')
            ->paginate(15)
            ->withQueryString();

        // Calculate stats from base query (unfiltered)
        $stats = [
            'total_records' => IrrigationRecord::where('farm_id', $farmId)->count(),
            'total_water' => (float) (IrrigationRecord::where('farm_id', $farmId)->sum('water_amount') ?? 0),
            'recent_records' => IrrigationRecord::where('farm_id', $farmId)
                ->where('irrigation_date', '>=', now()->subDays(30))
                ->count(),
            'by_method' => IrrigationRecord::where('farm_id', $farmId)
                ->selectRaw('irrigation_method, count(*) as count')
                ->groupBy('irrigation_method')
                ->pluck('count', 'irrigation_method')
                ->toArray(),
        ];

        return Inertia::render('Horticulture/Irrigation/Index', [
            'irrigationRecords' => $irrigationRecords,
            'stats' => $stats,
            'filters' => $filters,
            'crops' => Crop::where('farm_id', $farmId)->get(['id', 'name']),
            'irrigationMethodOptions' => [
                ['value' => 'sprinkler', 'label' => 'Sprinkler'],
                ['value' => 'drip', 'label' => 'Drip'],
                ['value' => 'flood', 'label' => 'Flood'],
                ['value' => 'manual', 'label' => 'Manual'],
                ['value' => 'automated', 'label' => 'Automated'],
            ],
            'irrigationStatusOptions' => [
                ['value' => 'scheduled', 'label' => 'Scheduled'],
                ['value' => 'completed', 'label' => 'Completed'],
                ['value' => 'skipped', 'label' => 'Skipped'],
                ['value' => 'failed', 'label' => 'Failed'],
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('irrigation.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Horticulture/Irrigation/Create', [
            'crops' => Crop::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'crop_id' => 'nullable|exists:crops,id',
            'location' => 'required|string|max:255',
            'irrigation_date' => 'required|date',
            'irrigation_time' => 'nullable',
            'irrigation_method' => 'required|in:sprinkler,drip,flood,manual,automated',
            'water_amount' => 'required|numeric|min:0',
            'water_unit' => 'required|string|max:20',
            'duration_minutes' => 'nullable|numeric|min:0',
            'irrigation_status' => 'required|in:scheduled,completed,skipped,failed',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;
        $irrigationRecord = IrrigationRecord::create($validated);

        event(new DataUpdated($farmId, 'irrigation', ['id' => $irrigationRecord->id]));

        return redirect()->route('irrigation.show', $irrigationRecord->id)
            ->with('success', 'Irrigation record created successfully.');
    }

    public function show(IrrigationRecord $irrigationRecord): Response
    {
        $irrigationRecord->load(['crop', 'recordedBy']);

        return Inertia::render('Horticulture/Irrigation/Show', [
            'irrigationRecord' => $irrigationRecord,
        ]);
    }

    public function edit(IrrigationRecord $irrigationRecord): Response
    {
        $irrigationRecord->load('crop');
        
        return Inertia::render('Horticulture/Irrigation/Edit', [
            'irrigationRecord' => $irrigationRecord,
            'crops' => Crop::where('farm_id', $irrigationRecord->farm_id)->get(),
        ]);
    }

    public function update(Request $request, IrrigationRecord $irrigationRecord)
    {
        $validated = $request->validate([
            'crop_id' => 'nullable|exists:crops,id',
            'location' => 'required|string|max:255',
            'irrigation_date' => 'required|date',
            'irrigation_time' => 'nullable',
            'irrigation_method' => 'required|in:sprinkler,drip,flood,manual,automated',
            'water_amount' => 'required|numeric|min:0',
            'water_unit' => 'required|string|max:20',
            'duration_minutes' => 'nullable|numeric|min:0',
            'irrigation_status' => 'required|in:scheduled,completed,skipped,failed',
            'notes' => 'nullable|string',
        ]);

        $irrigationRecord->update($validated);

        event(new DataUpdated($irrigationRecord->farm_id, 'irrigation', ['id' => $irrigationRecord->id]));

        return redirect()->route('irrigation.show', $irrigationRecord->id)
            ->with('success', 'Irrigation record updated successfully.');
    }

    public function destroy(IrrigationRecord $irrigationRecord)
    {
        $irrigationRecord->delete();

        return redirect()->route('irrigation.index')
            ->with('success', 'Irrigation record deleted successfully.');
    }

    private function applyFilters($query, array $filters)
    {
        if (!empty($filters['search'])) {
            $query->whereHas('crop', function ($q) use ($filters) {
                $q->where('name', 'like', '%' . $filters['search'] . '%');
            })->orWhere('location', 'like', '%' . $filters['search'] . '%');
        }

        if (!empty($filters['crop_id'])) {
            $query->where('crop_id', $filters['crop_id']);
        }

        if (!empty($filters['irrigation_method'])) {
            $query->where('irrigation_method', $filters['irrigation_method']);
        }

        if (!empty($filters['irrigation_status'])) {
            $query->where('irrigation_status', $filters['irrigation_status']);
        }

        if (!empty($filters['from_date'])) {
            $query->where('irrigation_date', '>=', $filters['from_date']);
        }

        if (!empty($filters['to_date'])) {
            $query->where('irrigation_date', '<=', $filters['to_date']);
        }

        return $query;
    }
}
