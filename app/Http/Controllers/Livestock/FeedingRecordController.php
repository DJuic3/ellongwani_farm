<?php

namespace App\Http\Controllers\Livestock;

use App\Http\Controllers\Controller;
use App\Models\AnimalFeedingRecord;
use App\Models\Animal;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class FeedingRecordController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Livestock/FeedingRecords/Index', [
                'noFarm' => true,
                'feedingRecords' => [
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
        
        $filters = $request->only(['search', 'feed_type', 'from_date', 'to_date']);
        
        $baseQuery = AnimalFeedingRecord::where('farm_id', $farmId)
            ->with(['animal']);
        
        $filteredQuery = $this->applyFilters(clone $baseQuery, $filters);
        
        $feedingRecords = $filteredQuery
            ->latest('feeding_date')
            ->paginate(15)
            ->withQueryString();

        // Calculate stats from base query (unfiltered)
        $stats = [
            'total_records' => AnimalFeedingRecord::where('farm_id', $farmId)->count(),
            'total_quantity' => (float) (AnimalFeedingRecord::where('farm_id', $farmId)->sum('quantity') ?? 0),
            'by_feed_type' => AnimalFeedingRecord::where('farm_id', $farmId)
                ->select('feed_type', DB::raw('count(*) as count'))
                ->groupBy('feed_type')
                ->pluck('count', 'feed_type')
                ->toArray(),
            'recent_records' => AnimalFeedingRecord::where('farm_id', $farmId)
                ->where('feeding_date', '>=', now()->subDays(30))
                ->count(),
        ];

        // Get unique feed types for filter dropdown
        $feedTypes = AnimalFeedingRecord::where('farm_id', $farmId)
            ->distinct()
            ->pluck('feed_type')
            ->filter()
            ->map(fn($type) => ['value' => $type, 'label' => $type])
            ->values()
            ->toArray();

        return Inertia::render('Livestock/FeedingRecords/Index', [
            'feedingRecords' => $feedingRecords,
            'stats' => $stats,
            'filters' => $filters,
            'feedTypeOptions' => $feedTypes,
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('feeding-records.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Livestock/FeedingRecords/Create', [
            'animals' => Animal::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'animal_id' => 'nullable|exists:animals,id',
            'feeding_group' => 'nullable|string|max:255',
            'feeding_date' => 'required|date',
            'feeding_time' => 'nullable',
            'feed_type' => 'required|string|max:255',
            'quantity' => 'required|numeric|min:0',
            'unit' => 'required|string|max:20',
            'supplements' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;
        $feedingRecord = AnimalFeedingRecord::create($validated);

        event(new DataUpdated($farmId, 'feeding_record', ['id' => $feedingRecord->id]));

        return redirect()->route('feeding-records.show', $feedingRecord->id)
            ->with('success', 'Feeding record created successfully.');
    }

    public function show(AnimalFeedingRecord $feedingRecord): Response
    {
        $feedingRecord->load(['animal', 'recordedBy']);

        return Inertia::render('Livestock/FeedingRecords/Show', [
            'feedingRecord' => $feedingRecord,
        ]);
    }

    public function edit(AnimalFeedingRecord $feedingRecord): Response
    {
        $feedingRecord->load('animal');
        
        return Inertia::render('Livestock/FeedingRecords/Edit', [
            'feedingRecord' => $feedingRecord,
            'animals' => Animal::where('farm_id', $feedingRecord->farm_id)->get(),
        ]);
    }

    public function update(Request $request, AnimalFeedingRecord $feedingRecord)
    {
        $validated = $request->validate([
            'animal_id' => 'nullable|exists:animals,id',
            'feeding_group' => 'nullable|string|max:255',
            'feeding_date' => 'required|date',
            'feeding_time' => 'nullable',
            'feed_type' => 'required|string|max:255',
            'quantity' => 'required|numeric|min:0',
            'unit' => 'required|string|max:20',
            'supplements' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $feedingRecord->update($validated);

        event(new DataUpdated($feedingRecord->farm_id, 'feeding_record', ['id' => $feedingRecord->id]));

        return redirect()->route('feeding-records.show', $feedingRecord->id)
            ->with('success', 'Feeding record updated successfully.');
    }

    public function destroy(AnimalFeedingRecord $feedingRecord)
    {
        $feedingRecord->delete();

        return redirect()->route('feeding-records.index')
            ->with('success', 'Feeding record deleted successfully.');
    }

    private function applyFilters($query, array $filters)
    {
        if (!empty($filters['search'])) {
            $query->whereHas('animal', function ($q) use ($filters) {
                $q->where('name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('animal_id', 'like', '%' . $filters['search'] . '%');
            })->orWhere('feed_type', 'like', '%' . $filters['search'] . '%')
              ->orWhere('feeding_group', 'like', '%' . $filters['search'] . '%');
        }

        if (!empty($filters['feed_type'])) {
            $query->where('feed_type', $filters['feed_type']);
        }

        if (!empty($filters['from_date'])) {
            $query->where('feeding_date', '>=', $filters['from_date']);
        }

        if (!empty($filters['to_date'])) {
            $query->where('feeding_date', '<=', $filters['to_date']);
        }

        return $query;
    }
}
