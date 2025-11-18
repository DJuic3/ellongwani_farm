<?php

namespace App\Http\Controllers\Horticulture;

use App\Http\Controllers\Controller;
use App\Models\PestDiseaseRecord;
use App\Models\Crop;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PestDiseaseController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Horticulture/PestDisease/Index', [
                'noFarm' => true,
                'pestDiseaseRecords' => [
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
        
        $pestDiseaseRecords = PestDiseaseRecord::where('farm_id', $farmId)
            ->with(['crop', 'recordedBy'])
            ->latest('record_date')
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_records' => PestDiseaseRecord::where('farm_id', $farmId)->count(),
            'by_type' => PestDiseaseRecord::where('farm_id', $farmId)
                ->selectRaw('type, count(*) as count')
                ->groupBy('type')
                ->pluck('count', 'type')
                ->toArray(),
            'by_status' => PestDiseaseRecord::where('farm_id', $farmId)
                ->selectRaw('status, count(*) as count')
                ->groupBy('status')
                ->pluck('count', 'status')
                ->toArray(),
            'recent_records' => PestDiseaseRecord::where('farm_id', $farmId)
                ->where('record_date', '>=', now()->subDays(30))
                ->count(),
        ];

        return Inertia::render('Horticulture/PestDisease/Index', [
            'pestDiseaseRecords' => $pestDiseaseRecords,
            'stats' => $stats,
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('pest-disease.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Horticulture/PestDisease/Create', [
            'crops' => Crop::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'crop_id' => 'nullable|exists:crops,id',
            'location' => 'required|string|max:255',
            'record_date' => 'required|date',
            'type' => 'required|in:pest,disease,weed',
            'name' => 'required|string|max:255',
            'severity' => 'required|in:low,medium,high,critical',
            'affected_area' => 'nullable|numeric|min:0',
            'area_unit' => 'nullable|string|max:20',
            'symptoms' => 'nullable|string',
            'treatment' => 'nullable|string',
            'pesticide_used' => 'nullable|string',
            'pesticide_quantity' => 'nullable|numeric|min:0',
            'pesticide_unit' => 'nullable|string|max:20',
            'treatment_date' => 'nullable|date',
            'status' => 'required|in:detected,treated,resolved,ongoing',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;
        $pestDiseaseRecord = PestDiseaseRecord::create($validated);

        event(new DataUpdated($farmId, 'pest_disease', ['id' => $pestDiseaseRecord->id]));

        return redirect()->route('pest-disease.show', $pestDiseaseRecord->id)
            ->with('success', 'Pest/Disease record created successfully.');
    }

    public function show(PestDiseaseRecord $pestDiseaseRecord): Response
    {
        $pestDiseaseRecord->load(['crop', 'recordedBy']);

        return Inertia::render('Horticulture/PestDisease/Show', [
            'pestDiseaseRecord' => $pestDiseaseRecord,
        ]);
    }

    public function edit(PestDiseaseRecord $pestDiseaseRecord): Response
    {
        $pestDiseaseRecord->load('crop');
        
        return Inertia::render('Horticulture/PestDisease/Edit', [
            'pestDiseaseRecord' => $pestDiseaseRecord,
            'crops' => Crop::where('farm_id', $pestDiseaseRecord->farm_id)->get(),
        ]);
    }

    public function update(Request $request, PestDiseaseRecord $pestDiseaseRecord)
    {
        $validated = $request->validate([
            'crop_id' => 'nullable|exists:crops,id',
            'location' => 'required|string|max:255',
            'record_date' => 'required|date',
            'type' => 'required|in:pest,disease,weed',
            'name' => 'required|string|max:255',
            'severity' => 'required|in:low,medium,high,critical',
            'affected_area' => 'nullable|numeric|min:0',
            'area_unit' => 'nullable|string|max:20',
            'symptoms' => 'nullable|string',
            'treatment' => 'nullable|string',
            'pesticide_used' => 'nullable|string',
            'pesticide_quantity' => 'nullable|numeric|min:0',
            'pesticide_unit' => 'nullable|string|max:20',
            'treatment_date' => 'nullable|date',
            'status' => 'required|in:detected,treated,resolved,ongoing',
            'notes' => 'nullable|string',
        ]);

        $pestDiseaseRecord->update($validated);

        event(new DataUpdated($pestDiseaseRecord->farm_id, 'pest_disease', ['id' => $pestDiseaseRecord->id]));

        return redirect()->route('pest-disease.show', $pestDiseaseRecord->id)
            ->with('success', 'Pest/Disease record updated successfully.');
    }

    public function destroy(PestDiseaseRecord $pestDiseaseRecord)
    {
        $pestDiseaseRecord->delete();

        return redirect()->route('pest-disease.index')
            ->with('success', 'Pest/Disease record deleted successfully.');
    }
}
