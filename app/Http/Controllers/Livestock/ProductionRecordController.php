<?php

namespace App\Http\Controllers\Livestock;

use App\Http\Controllers\Controller;
use App\Models\ProductionRecord;
use App\Models\Animal;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ProductionRecordController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Livestock/ProductionRecords/Index', [
                'noFarm' => true,
                'productionRecords' => [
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
        
        $productionRecords = ProductionRecord::where('farm_id', $farmId)
            ->with(['animal'])
            ->latest('record_date')
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_records' => ProductionRecord::where('farm_id', $farmId)->count(),
            'total_production' => ProductionRecord::where('farm_id', $farmId)->sum('quantity'),
            'by_type' => ProductionRecord::where('farm_id', $farmId)
                ->select('production_type', DB::raw('sum(quantity) as total'))
                ->groupBy('production_type')
                ->pluck('total', 'production_type')
                ->toArray(),
            'recent_records' => ProductionRecord::where('farm_id', $farmId)
                ->where('record_date', '>=', now()->subDays(30))
                ->count(),
        ];

        return Inertia::render('Livestock/ProductionRecords/Index', [
            'productionRecords' => $productionRecords,
            'stats' => $stats,
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('production-records.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Livestock/ProductionRecords/Create', [
            'animals' => Animal::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'animal_id' => 'required|exists:animals,id',
            'record_date' => 'required|date',
            'production_type' => 'required|in:milk,eggs,meat,wool,honey,other',
            'quantity' => 'required|numeric|min:0',
            'unit' => 'required|string|max:20',
            'quality_grade' => 'nullable|in:excellent,good,fair,poor',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;
        $productionRecord = ProductionRecord::create($validated);

        event(new DataUpdated($farmId, 'production_record', ['id' => $productionRecord->id]));

        return redirect()->route('production-records.show', $productionRecord->id)
            ->with('success', 'Production record created successfully.');
    }

    public function show(ProductionRecord $productionRecord): Response
    {
        $productionRecord->load(['animal', 'recordedBy']);

        return Inertia::render('Livestock/ProductionRecords/Show', [
            'productionRecord' => $productionRecord,
        ]);
    }

    public function edit(ProductionRecord $productionRecord): Response
    {
        $productionRecord->load('animal');
        
        return Inertia::render('Livestock/ProductionRecords/Edit', [
            'productionRecord' => $productionRecord,
            'animals' => Animal::where('farm_id', $productionRecord->farm_id)->get(),
        ]);
    }

    public function update(Request $request, ProductionRecord $productionRecord)
    {
        $validated = $request->validate([
            'animal_id' => 'required|exists:animals,id',
            'record_date' => 'required|date',
            'production_type' => 'required|in:milk,eggs,meat,wool,honey,other',
            'quantity' => 'required|numeric|min:0',
            'unit' => 'required|string|max:20',
            'quality_grade' => 'nullable|in:excellent,good,fair,poor',
            'notes' => 'nullable|string',
        ]);

        $productionRecord->update($validated);

        event(new DataUpdated($productionRecord->farm_id, 'production_record', ['id' => $productionRecord->id]));

        return redirect()->route('production-records.show', $productionRecord->id)
            ->with('success', 'Production record updated successfully.');
    }

    public function destroy(ProductionRecord $productionRecord)
    {
        $productionRecord->delete();

        return redirect()->route('production-records.index')
            ->with('success', 'Production record deleted successfully.');
    }
}
