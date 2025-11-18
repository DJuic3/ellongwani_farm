<?php

namespace App\Http\Controllers\Livestock;

use App\Http\Controllers\Controller;
use App\Models\AnimalHealthRecord;
use App\Models\Animal;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class HealthRecordController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Livestock/HealthRecords/Index', [
                'noFarm' => true,
                'healthRecords' => [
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
        
        $filters = $request->only(['search', 'health_status', 'from_date', 'to_date']);
        
        $baseQuery = AnimalHealthRecord::where('farm_id', $farmId)
            ->with(['animal', 'veterinarian']);
        
        $filteredQuery = $this->applyFilters(clone $baseQuery, $filters);
        
        $healthRecords = $filteredQuery
            ->latest('record_date')
            ->paginate(15)
            ->withQueryString();

        // Calculate stats from base query (unfiltered)
        $stats = [
            'total_records' => AnimalHealthRecord::where('farm_id', $farmId)->count(),
            'by_status' => AnimalHealthRecord::where('farm_id', $farmId)
                ->select('health_status', DB::raw('count(*) as count'))
                ->groupBy('health_status')
                ->pluck('count', 'health_status')
                ->toArray(),
            'recent_records' => AnimalHealthRecord::where('farm_id', $farmId)
                ->where('record_date', '>=', now()->subDays(30))
                ->count(),
            'total_cost' => (float) (AnimalHealthRecord::where('farm_id', $farmId)
                ->whereNotNull('cost')
                ->sum('cost') ?? 0),
        ];

        return Inertia::render('Livestock/HealthRecords/Index', [
            'healthRecords' => $healthRecords,
            'stats' => $stats,
            'filters' => $filters,
            'healthStatusOptions' => [
                ['value' => 'healthy', 'label' => 'Healthy'],
                ['value' => 'sick', 'label' => 'Sick'],
                ['value' => 'injured', 'label' => 'Injured'],
                ['value' => 'recovering', 'label' => 'Recovering'],
                ['value' => 'quarantine', 'label' => 'Quarantine'],
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('health-records.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Livestock/HealthRecords/Create', [
            'animals' => Animal::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'animal_id' => 'required|exists:animals,id',
            'record_date' => 'required|date',
            'health_status' => 'required|in:healthy,sick,injured,recovering,quarantine',
            'condition' => 'nullable|string|max:255',
            'symptoms' => 'nullable|string',
            'diagnosis' => 'nullable|string',
            'treatment' => 'nullable|string',
            'medication' => 'nullable|string',
            'medication_dosage' => 'nullable|numeric|min:0',
            'medication_unit' => 'nullable|string|max:20',
            'treatment_start_date' => 'nullable|date',
            'treatment_end_date' => 'nullable|date|after_or_equal:treatment_start_date',
            'veterinarian_id' => 'nullable|exists:users,id',
            'cost' => 'nullable|numeric|min:0',
            'cost_currency' => 'required|string|size:3',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $healthRecord = AnimalHealthRecord::create($validated);

        event(new DataUpdated($farmId, 'health_record', ['id' => $healthRecord->id]));

        return redirect()->route('health-records.show', $healthRecord->id)
            ->with('success', 'Health record created successfully.');
    }

    public function show(AnimalHealthRecord $healthRecord): Response
    {
        $healthRecord->load(['animal', 'veterinarian']);

        return Inertia::render('Livestock/HealthRecords/Show', [
            'healthRecord' => $healthRecord,
        ]);
    }

    public function edit(AnimalHealthRecord $healthRecord): Response
    {
        $healthRecord->load('animal');
        
        return Inertia::render('Livestock/HealthRecords/Edit', [
            'healthRecord' => $healthRecord,
            'animals' => Animal::where('farm_id', $healthRecord->farm_id)->get(),
        ]);
    }

    public function update(Request $request, AnimalHealthRecord $healthRecord)
    {
        $validated = $request->validate([
            'animal_id' => 'required|exists:animals,id',
            'record_date' => 'required|date',
            'health_status' => 'required|in:healthy,sick,injured,recovering,quarantine',
            'condition' => 'nullable|string|max:255',
            'symptoms' => 'nullable|string',
            'diagnosis' => 'nullable|string',
            'treatment' => 'nullable|string',
            'medication' => 'nullable|string',
            'medication_dosage' => 'nullable|numeric|min:0',
            'medication_unit' => 'nullable|string|max:20',
            'treatment_start_date' => 'nullable|date',
            'treatment_end_date' => 'nullable|date|after_or_equal:treatment_start_date',
            'veterinarian_id' => 'nullable|exists:users,id',
            'cost' => 'nullable|numeric|min:0',
            'cost_currency' => 'required|string|size:3',
            'notes' => 'nullable|string',
        ]);

        $healthRecord->update($validated);

        event(new DataUpdated($healthRecord->farm_id, 'health_record', ['id' => $healthRecord->id]));

        return redirect()->route('health-records.show', $healthRecord->id)
            ->with('success', 'Health record updated successfully.');
    }

    public function destroy(AnimalHealthRecord $healthRecord)
    {
        $healthRecord->delete();

        return redirect()->route('health-records.index')
            ->with('success', 'Health record deleted successfully.');
    }

    private function applyFilters($query, array $filters)
    {
        if (!empty($filters['search'])) {
            $query->whereHas('animal', function ($q) use ($filters) {
                $q->where('name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('animal_id', 'like', '%' . $filters['search'] . '%');
            })->orWhere('condition', 'like', '%' . $filters['search'] . '%');
        }

        if (!empty($filters['health_status'])) {
            $query->where('health_status', $filters['health_status']);
        }

        if (!empty($filters['from_date'])) {
            $query->where('record_date', '>=', $filters['from_date']);
        }

        if (!empty($filters['to_date'])) {
            $query->where('record_date', '<=', $filters['to_date']);
        }

        return $query;
    }
}
