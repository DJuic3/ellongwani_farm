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
        
        $filters = $request->only(['search', 'production_type', 'from_date', 'to_date']);
        
        $baseQuery = ProductionRecord::where('farm_id', $farmId);
        $filteredQuery = $this->applyFilters(clone $baseQuery, $filters);
        
        $productionRecords = $filteredQuery
            ->with(['animal'])
            ->latest('record_date')
            ->paginate(15)
            ->withQueryString();

        // Calculate stats (always from full dataset, not filtered)
        $stats = [
            'total_records' => ProductionRecord::where('farm_id', $farmId)->count(),
            'total_production' => (float) (ProductionRecord::where('farm_id', $farmId)->sum('quantity') ?? 0),
            'by_type' => ProductionRecord::where('farm_id', $farmId)
                ->select('production_type', DB::raw('sum(quantity) as total'))
                ->groupBy('production_type')
                ->pluck('total', 'production_type')
                ->toArray(),
            'recent_records' => ProductionRecord::where('farm_id', $farmId)
                ->where('record_date', '>=', now()->subDays(30))
                ->count(),
        ];

        $productionTypeOptions = [
            ['value' => 'milk', 'label' => 'Milk'],
            ['value' => 'eggs', 'label' => 'Eggs'],
            ['value' => 'meat', 'label' => 'Meat'],
            ['value' => 'wool', 'label' => 'Wool'],
            ['value' => 'honey', 'label' => 'Honey'],
            ['value' => 'other', 'label' => 'Other'],
        ];

        return Inertia::render('Livestock/ProductionRecords/Index', [
            'productionRecords' => $productionRecords,
            'stats' => $stats,
            'filters' => $filters,
            'productionTypeOptions' => $productionTypeOptions,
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
            ->when($filters['production_type'] ?? null, function ($q, $value) {
                $q->where('production_type', $value);
            })
            ->when($filters['from_date'] ?? null, function ($q, $value) {
                $q->where('record_date', '>=', $value);
            })
            ->when($filters['to_date'] ?? null, function ($q, $value) {
                $q->where('record_date', '<=', $value);
            });
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('production-records.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Livestock/ProductionRecords/Create', [
            'animals' => Animal::where('farm_id', $farmId)->get(['id', 'animal_id', 'name', 'type', 'quantity']),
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
            'total_eggs_collected' => 'nullable|numeric|min:0',
            'breakages' => 'nullable|numeric|min:0',
            'production' => 'nullable|numeric|min:0',
            'laying_percentage' => 'nullable|numeric|min:0|max:100',
            'quality_grade' => 'nullable|in:excellent,good,fair,poor',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $animal = Animal::where('farm_id', $farmId)->findOrFail($validated['animal_id']);

        if ($validated['production_type'] === 'eggs') {
            $validated['unit'] = $validated['unit'] ?: 'pieces';
            $validated['production'] = $validated['production'] ?? $validated['quantity'];
            $validated['total_eggs_collected'] = $validated['total_eggs_collected'] ?? $validated['quantity'];
            $validated['breakages'] = $validated['breakages'] ?? 0;

            if (!isset($validated['laying_percentage']) && (int) $animal->quantity > 0) {
                $validated['laying_percentage'] = round((((float) $validated['production']) / (int) $animal->quantity) * 100, 2);
            }
        } else {
            $validated['total_eggs_collected'] = null;
            $validated['breakages'] = null;
            $validated['production'] = null;
            $validated['laying_percentage'] = null;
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
            'animals' => Animal::where('farm_id', $productionRecord->farm_id)->get(['id', 'animal_id', 'name', 'type', 'quantity']),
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
            'total_eggs_collected' => 'nullable|numeric|min:0',
            'breakages' => 'nullable|numeric|min:0',
            'production' => 'nullable|numeric|min:0',
            'laying_percentage' => 'nullable|numeric|min:0|max:100',
            'quality_grade' => 'nullable|in:excellent,good,fair,poor',
            'notes' => 'nullable|string',
        ]);

        $animal = Animal::where('farm_id', $productionRecord->farm_id)->findOrFail($validated['animal_id']);

        if ($validated['production_type'] === 'eggs') {
            $validated['unit'] = $validated['unit'] ?: 'pieces';
            $validated['production'] = $validated['production'] ?? $validated['quantity'];
            $validated['total_eggs_collected'] = $validated['total_eggs_collected'] ?? $validated['quantity'];
            $validated['breakages'] = $validated['breakages'] ?? 0;

            if (!isset($validated['laying_percentage']) && (int) $animal->quantity > 0) {
                $validated['laying_percentage'] = round((((float) $validated['production']) / (int) $animal->quantity) * 100, 2);
            }
        } else {
            $validated['total_eggs_collected'] = null;
            $validated['breakages'] = null;
            $validated['production'] = null;
            $validated['laying_percentage'] = null;
        }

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
