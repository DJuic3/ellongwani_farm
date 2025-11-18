<?php

namespace App\Http\Controllers\Livestock;

use App\Http\Controllers\Controller;
use App\Models\AnimalFeedingRecord;
use App\Models\Animal;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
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
        
        $feedingRecords = AnimalFeedingRecord::where('farm_id', $farmId)
            ->with(['animal'])
            ->latest('feeding_date')
            ->paginate(15);

        return Inertia::render('Livestock/FeedingRecords/Index', [
            'feedingRecords' => $feedingRecords,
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
}
