<?php

namespace App\Http\Controllers\Livestock;

use App\Http\Controllers\Controller;
use App\Models\BreedingRecord;
use App\Models\Animal;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BreedingRecordController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Livestock/BreedingRecords/Index', [
                'noFarm' => true,
                'breedingRecords' => [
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
        
        $filters = $request->only(['search', 'breeding_method', 'pregnancy_status', 'from_date', 'to_date']);
        
        $baseQuery = BreedingRecord::where('farm_id', $farmId)
            ->with(['femaleAnimal', 'maleAnimal']);
        
        $filteredQuery = $this->applyFilters(clone $baseQuery, $filters);
        
        $breedingRecords = $filteredQuery
            ->latest('breeding_date')
            ->paginate(15)
            ->withQueryString();

        // Calculate stats from base query (unfiltered)
        $stats = [
            'total_records' => BreedingRecord::where('farm_id', $farmId)->count(),
            'pregnant' => BreedingRecord::where('farm_id', $farmId)
                ->where('pregnancy_status', 'pregnant')
                ->count(),
            'not_pregnant' => BreedingRecord::where('farm_id', $farmId)
                ->where('pregnancy_status', 'not_pregnant')
                ->count(),
            'recent_records' => BreedingRecord::where('farm_id', $farmId)
                ->where('breeding_date', '>=', now()->subDays(90))
                ->count(),
        ];

        return Inertia::render('Livestock/BreedingRecords/Index', [
            'breedingRecords' => $breedingRecords,
            'stats' => $stats,
            'filters' => $filters,
            'breedingMethodOptions' => [
                ['value' => 'natural', 'label' => 'Natural'],
                ['value' => 'artificial_insemination', 'label' => 'Artificial Insemination'],
                ['value' => 'embryo_transfer', 'label' => 'Embryo Transfer'],
            ],
            'pregnancyStatusOptions' => [
                ['value' => 'pregnant', 'label' => 'Pregnant'],
                ['value' => 'not_pregnant', 'label' => 'Not Pregnant'],
                ['value' => 'aborted', 'label' => 'Aborted'],
                ['value' => 'unknown', 'label' => 'Unknown'],
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('breeding-records.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Livestock/BreedingRecords/Create', [
            'animals' => Animal::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'female_animal_id' => 'required|exists:animals,id',
            'male_animal_id' => 'nullable|exists:animals,id',
            'breeding_date' => 'required|date',
            'breeding_method' => 'required|in:natural,artificial_insemination,embryo_transfer',
            'expected_due_date' => 'nullable|date|after:breeding_date',
            'actual_due_date' => 'nullable|date',
            'pregnancy_status' => 'nullable|in:pregnant,not_pregnant,aborted,unknown',
            'pregnancy_check_date' => 'nullable|date',
            'offspring_count' => 'nullable|integer|min:0',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;
        $breedingRecord = BreedingRecord::create($validated);

        event(new DataUpdated($farmId, 'breeding_record', ['id' => $breedingRecord->id]));

        return redirect()->route('breeding-records.show', $breedingRecord->id)
            ->with('success', 'Breeding record created successfully.');
    }

    public function show(BreedingRecord $breedingRecord): Response
    {
        $breedingRecord->load(['femaleAnimal', 'maleAnimal', 'recordedBy']);

        return Inertia::render('Livestock/BreedingRecords/Show', [
            'breedingRecord' => $breedingRecord,
        ]);
    }

    public function edit(BreedingRecord $breedingRecord): Response
    {
        $breedingRecord->load(['femaleAnimal', 'maleAnimal']);
        
        return Inertia::render('Livestock/BreedingRecords/Edit', [
            'breedingRecord' => $breedingRecord,
            'animals' => Animal::where('farm_id', $breedingRecord->farm_id)->get(),
        ]);
    }

    public function update(Request $request, BreedingRecord $breedingRecord)
    {
        $validated = $request->validate([
            'female_animal_id' => 'required|exists:animals,id',
            'male_animal_id' => 'nullable|exists:animals,id',
            'breeding_date' => 'required|date',
            'breeding_method' => 'required|in:natural,artificial_insemination,embryo_transfer',
            'expected_due_date' => 'nullable|date|after:breeding_date',
            'actual_due_date' => 'nullable|date',
            'pregnancy_status' => 'nullable|in:pregnant,not_pregnant,aborted,unknown',
            'pregnancy_check_date' => 'nullable|date',
            'offspring_count' => 'nullable|integer|min:0',
            'notes' => 'nullable|string',
        ]);

        $breedingRecord->update($validated);

        event(new DataUpdated($breedingRecord->farm_id, 'breeding_record', ['id' => $breedingRecord->id]));

        return redirect()->route('breeding-records.show', $breedingRecord->id)
            ->with('success', 'Breeding record updated successfully.');
    }

    public function destroy(BreedingRecord $breedingRecord)
    {
        $breedingRecord->delete();

        return redirect()->route('breeding-records.index')
            ->with('success', 'Breeding record deleted successfully.');
    }

    private function applyFilters($query, array $filters)
    {
        if (!empty($filters['search'])) {
            $query->whereHas('femaleAnimal', function ($q) use ($filters) {
                $q->where('name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('animal_id', 'like', '%' . $filters['search'] . '%');
            })->orWhereHas('maleAnimal', function ($q) use ($filters) {
                $q->where('name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('animal_id', 'like', '%' . $filters['search'] . '%');
            });
        }

        if (!empty($filters['breeding_method'])) {
            $query->where('breeding_method', $filters['breeding_method']);
        }

        if (!empty($filters['pregnancy_status'])) {
            $query->where('pregnancy_status', $filters['pregnancy_status']);
        }

        if (!empty($filters['from_date'])) {
            $query->where('breeding_date', '>=', $filters['from_date']);
        }

        if (!empty($filters['to_date'])) {
            $query->where('breeding_date', '<=', $filters['to_date']);
        }

        return $query;
    }
}
