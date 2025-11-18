<?php

namespace App\Http\Controllers\Horticulture;

use App\Http\Controllers\Controller;
use App\Models\YieldRecord;
use App\Models\Crop;
use App\Models\CropPlanting;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class YieldController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Horticulture/YieldRecords/Index', [
                'noFarm' => true,
                'yieldRecords' => [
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
        
        $yieldRecords = YieldRecord::where('farm_id', $farmId)
            ->with(['crop', 'planting', 'harvestedBy'])
            ->latest('harvest_date')
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_records' => YieldRecord::where('farm_id', $farmId)->count(),
            'total_yield' => (float) (YieldRecord::where('farm_id', $farmId)->sum('yield_quantity') ?? 0),
            'recent_records' => YieldRecord::where('farm_id', $farmId)
                ->where('harvest_date', '>=', now()->subDays(30))
                ->count(),
            'avg_yield_per_area' => (float) (YieldRecord::where('farm_id', $farmId)
                ->whereNotNull('yield_per_area')
                ->avg('yield_per_area') ?? 0),
        ];

        return Inertia::render('Horticulture/YieldRecords/Index', [
            'yieldRecords' => $yieldRecords,
            'stats' => $stats,
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('yield-records.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Horticulture/YieldRecords/Create', [
            'crops' => Crop::where('farm_id', $farmId)->get(),
            'plantings' => CropPlanting::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'crop_id' => 'required|exists:crops,id',
            'planting_id' => 'nullable|exists:crop_plantings,id',
            'harvest_date' => 'required|date',
            'yield_quantity' => 'required|numeric|min:0',
            'yield_unit' => 'required|string|max:20',
            'area_harvested' => 'nullable|numeric|min:0',
            'area_unit' => 'nullable|string|max:20',
            'quality_grade' => 'nullable|in:excellent,good,fair,poor',
            'market_price' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'storage_location' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['harvested_by'] = $request->user()->id;
        
        // Calculate yield per area if both are provided
        if (isset($validated['area_harvested']) && $validated['area_harvested'] > 0) {
            $validated['yield_per_area'] = $validated['yield_quantity'] / $validated['area_harvested'];
        }
        
        $yieldRecord = YieldRecord::create($validated);

        event(new DataUpdated($farmId, 'yield_record', ['id' => $yieldRecord->id]));

        return redirect()->route('yield-records.show', $yieldRecord->id)
            ->with('success', 'Yield record created successfully.');
    }

    public function show(YieldRecord $yieldRecord): Response
    {
        $yieldRecord->load(['crop', 'planting', 'harvestedBy']);

        return Inertia::render('Horticulture/YieldRecords/Show', [
            'yieldRecord' => $yieldRecord,
        ]);
    }

    public function edit(YieldRecord $yieldRecord): Response
    {
        $yieldRecord->load(['crop', 'planting']);
        
        return Inertia::render('Horticulture/YieldRecords/Edit', [
            'yieldRecord' => $yieldRecord,
            'crops' => Crop::where('farm_id', $yieldRecord->farm_id)->get(),
            'plantings' => CropPlanting::where('farm_id', $yieldRecord->farm_id)->get(),
        ]);
    }

    public function update(Request $request, YieldRecord $yieldRecord)
    {
        $validated = $request->validate([
            'crop_id' => 'required|exists:crops,id',
            'planting_id' => 'nullable|exists:crop_plantings,id',
            'harvest_date' => 'required|date',
            'yield_quantity' => 'required|numeric|min:0',
            'yield_unit' => 'required|string|max:20',
            'area_harvested' => 'nullable|numeric|min:0',
            'area_unit' => 'nullable|string|max:20',
            'quality_grade' => 'nullable|in:excellent,good,fair,poor',
            'market_price' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'storage_location' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        // Calculate yield per area if both are provided
        if (isset($validated['area_harvested']) && $validated['area_harvested'] > 0) {
            $validated['yield_per_area'] = $validated['yield_quantity'] / $validated['area_harvested'];
        }

        $yieldRecord->update($validated);

        event(new DataUpdated($yieldRecord->farm_id, 'yield_record', ['id' => $yieldRecord->id]));

        return redirect()->route('yield-records.show', $yieldRecord->id)
            ->with('success', 'Yield record updated successfully.');
    }

    public function destroy(YieldRecord $yieldRecord)
    {
        $yieldRecord->delete();

        return redirect()->route('yield-records.index')
            ->with('success', 'Yield record deleted successfully.');
    }
}
