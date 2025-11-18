<?php

namespace App\Http\Controllers\Livestock;

use App\Http\Controllers\Controller;
use App\Models\WeightRecord;
use App\Models\Animal;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class WeightRecordController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Livestock/WeightRecords/Index', [
                'noFarm' => true,
                'weightRecords' => [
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
        
        $filters = $request->only(['search', 'weighing_purpose', 'from_date', 'to_date']);
        
        $baseQuery = WeightRecord::where('farm_id', $farmId);
        $filteredQuery = $this->applyFilters(clone $baseQuery, $filters);
        
        $weightRecords = $filteredQuery
            ->with(['animal'])
            ->latest('weighing_date')
            ->paginate(15)
            ->withQueryString();

        // Calculate stats (always from full dataset, not filtered)
        $stats = [
            'total_records' => WeightRecord::where('farm_id', $farmId)->count(),
            'avg_weight' => (float) (WeightRecord::where('farm_id', $farmId)->avg('weight') ?? 0),
            'max_weight' => (float) (WeightRecord::where('farm_id', $farmId)->max('weight') ?? 0),
            'min_weight' => (float) (WeightRecord::where('farm_id', $farmId)->min('weight') ?? 0),
            'recent_records' => WeightRecord::where('farm_id', $farmId)
                ->where('weighing_date', '>=', now()->subDays(30))
                ->count(),
        ];

        $purposeOptions = [
            ['value' => 'routine', 'label' => 'Routine'],
            ['value' => 'pre_breeding', 'label' => 'Pre-Breeding'],
            ['value' => 'pre_slaughter', 'label' => 'Pre-Slaughter'],
            ['value' => 'health_check', 'label' => 'Health Check'],
            ['value' => 'other', 'label' => 'Other'],
        ];

        return Inertia::render('Livestock/WeightRecords/Index', [
            'weightRecords' => $weightRecords,
            'stats' => $stats,
            'filters' => $filters,
            'purposeOptions' => $purposeOptions,
        ]);
    }

    private function applyFilters($query, array $filters)
    {
        return $query
            ->when($filters['search'] ?? null, function ($q, $value) {
                $q->whereHas('animal', function ($animalQuery) use ($value) {
                    $animalQuery->where('name', 'like', '%' . $value . '%')
                        ->orWhere('animal_id', 'like', '%' . $value . '%');
                });
            })
            ->when($filters['weighing_purpose'] ?? null, function ($q, $value) {
                $q->where('weighing_purpose', $value);
            })
            ->when($filters['from_date'] ?? null, function ($q, $value) {
                $q->where('weighing_date', '>=', $value);
            })
            ->when($filters['to_date'] ?? null, function ($q, $value) {
                $q->where('weighing_date', '<=', $value);
            });
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('weight-records.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Livestock/WeightRecords/Create', [
            'animals' => Animal::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'animal_id' => 'required|exists:animals,id',
            'weighing_date' => 'required|date',
            'weighing_time' => 'nullable',
            'weight' => 'required|numeric|min:0',
            'unit' => 'required|string|max:20',
            'weighing_purpose' => 'required|in:routine,pre_breeding,pre_slaughter,health_check,other',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;
        $weightRecord = WeightRecord::create($validated);

        event(new DataUpdated($farmId, 'weight_record', ['id' => $weightRecord->id]));

        return redirect()->route('weight-records.show', $weightRecord->id)
            ->with('success', 'Weight record created successfully.');
    }

    public function show(WeightRecord $weightRecord): Response
    {
        $weightRecord->load(['animal', 'recordedBy']);

        return Inertia::render('Livestock/WeightRecords/Show', [
            'weightRecord' => $weightRecord,
        ]);
    }

    public function edit(WeightRecord $weightRecord): Response
    {
        $weightRecord->load('animal');
        
        return Inertia::render('Livestock/WeightRecords/Edit', [
            'weightRecord' => $weightRecord,
            'animals' => Animal::where('farm_id', $weightRecord->farm_id)->get(),
        ]);
    }

    public function update(Request $request, WeightRecord $weightRecord)
    {
        $validated = $request->validate([
            'animal_id' => 'required|exists:animals,id',
            'weighing_date' => 'required|date',
            'weighing_time' => 'nullable',
            'weight' => 'required|numeric|min:0',
            'unit' => 'required|string|max:20',
            'weighing_purpose' => 'required|in:routine,pre_breeding,pre_slaughter,health_check,other',
            'notes' => 'nullable|string',
        ]);

        $weightRecord->update($validated);

        event(new DataUpdated($weightRecord->farm_id, 'weight_record', ['id' => $weightRecord->id]));

        return redirect()->route('weight-records.show', $weightRecord->id)
            ->with('success', 'Weight record updated successfully.');
    }

    public function destroy(WeightRecord $weightRecord)
    {
        $weightRecord->delete();

        return redirect()->route('weight-records.index')
            ->with('success', 'Weight record deleted successfully.');
    }
}
