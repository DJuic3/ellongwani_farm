<?php

namespace App\Http\Controllers\Horticulture;

use App\Http\Controllers\Controller;
use App\Models\SoilHealthRecord;
use App\Models\Crop;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SoilHealthController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Horticulture/SoilHealth/Index', [
                'noFarm' => true,
                'soilRecords' => [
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
        
        $soilRecords = SoilHealthRecord::where('farm_id', $farmId)
            ->with(['crop', 'recordedBy'])
            ->latest('record_date')
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_records' => SoilHealthRecord::where('farm_id', $farmId)->count(),
            'recent_records' => SoilHealthRecord::where('farm_id', $farmId)
                ->where('record_date', '>=', now()->subDays(30))
                ->count(),
            'avg_ph' => (float) (SoilHealthRecord::where('farm_id', $farmId)
                ->whereNotNull('ph_level')
                ->avg('ph_level') ?? 0),
            'avg_organic_matter' => (float) (SoilHealthRecord::where('farm_id', $farmId)
                ->whereNotNull('organic_matter')
                ->avg('organic_matter') ?? 0),
        ];

        return Inertia::render('Horticulture/SoilHealth/Index', [
            'soilRecords' => $soilRecords,
            'stats' => $stats,
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('soil-health.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Horticulture/SoilHealth/Create', [
            'crops' => Crop::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'crop_id' => 'nullable|exists:crops,id',
            'location' => 'required|string|max:255',
            'record_date' => 'required|date',
            'ph_level' => 'nullable|numeric|min:0|max:14',
            'nitrogen' => 'nullable|numeric|min:0',
            'phosphorus' => 'nullable|numeric|min:0',
            'potassium' => 'nullable|numeric|min:0',
            'organic_matter' => 'nullable|numeric|min:0|max:100',
            'moisture_content' => 'nullable|numeric|min:0|max:100',
            'fertilizer_applied' => 'nullable|string',
            'fertilizer_quantity' => 'nullable|numeric|min:0',
            'fertilizer_unit' => 'nullable|string|max:20',
            'fertilizer_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;
        $soilRecord = SoilHealthRecord::create($validated);

        event(new DataUpdated($farmId, 'soil_health', ['id' => $soilRecord->id]));

        return redirect()->route('soil-health.show', $soilRecord->id)
            ->with('success', 'Soil health record created successfully.');
    }

    public function show(SoilHealthRecord $soilRecord): Response
    {
        $soilRecord->load(['crop', 'recordedBy']);

        return Inertia::render('Horticulture/SoilHealth/Show', [
            'soilRecord' => $soilRecord,
        ]);
    }

    public function edit(SoilHealthRecord $soilRecord): Response
    {
        $soilRecord->load('crop');
        
        return Inertia::render('Horticulture/SoilHealth/Edit', [
            'soilRecord' => $soilRecord,
            'crops' => Crop::where('farm_id', $soilRecord->farm_id)->get(),
        ]);
    }

    public function update(Request $request, SoilHealthRecord $soilRecord)
    {
        $validated = $request->validate([
            'crop_id' => 'nullable|exists:crops,id',
            'location' => 'required|string|max:255',
            'record_date' => 'required|date',
            'ph_level' => 'nullable|numeric|min:0|max:14',
            'nitrogen' => 'nullable|numeric|min:0',
            'phosphorus' => 'nullable|numeric|min:0',
            'potassium' => 'nullable|numeric|min:0',
            'organic_matter' => 'nullable|numeric|min:0|max:100',
            'moisture_content' => 'nullable|numeric|min:0|max:100',
            'fertilizer_applied' => 'nullable|string',
            'fertilizer_quantity' => 'nullable|numeric|min:0',
            'fertilizer_unit' => 'nullable|string|max:20',
            'fertilizer_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $soilRecord->update($validated);

        event(new DataUpdated($soilRecord->farm_id, 'soil_health', ['id' => $soilRecord->id]));

        return redirect()->route('soil-health.show', $soilRecord->id)
            ->with('success', 'Soil health record updated successfully.');
    }

    public function destroy(SoilHealthRecord $soilRecord)
    {
        $soilRecord->delete();

        return redirect()->route('soil-health.index')
            ->with('success', 'Soil health record deleted successfully.');
    }
}
