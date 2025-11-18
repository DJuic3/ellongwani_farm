<?php

namespace App\Http\Controllers\Horticulture;

use App\Http\Controllers\Controller;
use App\Models\CropPlanting;
use App\Models\Crop;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PlantingController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Horticulture/Plantings/Index', [
                'noFarm' => true,
                'plantings' => [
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
        
        $filters = $request->only(['search', 'crop_id', 'planting_method', 'from_date', 'to_date']);
        
        $baseQuery = CropPlanting::where('farm_id', $farmId)
            ->with(['crop', 'plantedBy']);
        
        $filteredQuery = $this->applyFilters(clone $baseQuery, $filters);
        
        $plantings = $filteredQuery
            ->latest('planting_date')
            ->paginate(15)
            ->withQueryString();

        // Calculate stats from base query (unfiltered)
        $stats = [
            'total_plantings' => CropPlanting::where('farm_id', $farmId)->count(),
            'recent_plantings' => CropPlanting::where('farm_id', $farmId)
                ->where('planting_date', '>=', now()->subDays(30))
                ->count(),
            'upcoming_harvests' => CropPlanting::where('farm_id', $farmId)
                ->whereNotNull('expected_harvest_date')
                ->where('expected_harvest_date', '>=', now())
                ->where('expected_harvest_date', '<=', now()->addDays(30))
                ->count(),
            'harvested' => CropPlanting::where('farm_id', $farmId)
                ->whereNotNull('actual_harvest_date')
                ->count(),
        ];

        // Get unique planting methods for filter dropdown
        $plantingMethods = CropPlanting::where('farm_id', $farmId)
            ->distinct()
            ->pluck('planting_method')
            ->filter()
            ->map(fn($method) => ['value' => $method, 'label' => $method])
            ->values()
            ->toArray();

        return Inertia::render('Horticulture/Plantings/Index', [
            'plantings' => $plantings,
            'stats' => $stats,
            'filters' => $filters,
            'crops' => Crop::where('farm_id', $farmId)->get(['id', 'name']),
            'plantingMethodOptions' => $plantingMethods,
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('plantings.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Horticulture/Plantings/Create', [
            'crops' => Crop::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'crop_id' => 'required|exists:crops,id',
            'planting_date' => 'required|date',
            'expected_harvest_date' => 'nullable|date|after:planting_date',
            'actual_harvest_date' => 'nullable|date',
            'seed_quantity' => 'nullable|numeric|min:0',
            'seed_unit' => 'nullable|string|max:20',
            'seed_variety' => 'nullable|string|max:255',
            'planting_method' => 'nullable|string',
            'spacing' => 'nullable|numeric|min:0',
            'spacing_unit' => 'nullable|string|max:20',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['planted_by'] = $request->user()->id;
        $planting = CropPlanting::create($validated);

        event(new DataUpdated($farmId, 'planting', ['id' => $planting->id]));

        return redirect()->route('plantings.show', $planting->id)
            ->with('success', 'Planting record created successfully.');
    }

    public function show(CropPlanting $planting): Response
    {
        $planting->load(['crop', 'plantedBy']);

        return Inertia::render('Horticulture/Plantings/Show', [
            'planting' => $planting,
        ]);
    }

    public function edit(CropPlanting $planting): Response
    {
        $planting->load('crop');
        
        return Inertia::render('Horticulture/Plantings/Edit', [
            'planting' => $planting,
            'crops' => Crop::where('farm_id', $planting->farm_id)->get(),
        ]);
    }

    public function update(Request $request, CropPlanting $planting)
    {
        $validated = $request->validate([
            'crop_id' => 'required|exists:crops,id',
            'planting_date' => 'required|date',
            'expected_harvest_date' => 'nullable|date|after:planting_date',
            'actual_harvest_date' => 'nullable|date',
            'seed_quantity' => 'nullable|numeric|min:0',
            'seed_unit' => 'nullable|string|max:20',
            'seed_variety' => 'nullable|string|max:255',
            'planting_method' => 'nullable|string',
            'spacing' => 'nullable|numeric|min:0',
            'spacing_unit' => 'nullable|string|max:20',
            'notes' => 'nullable|string',
        ]);

        $planting->update($validated);

        event(new DataUpdated($planting->farm_id, 'planting', ['id' => $planting->id]));

        return redirect()->route('plantings.show', $planting->id)
            ->with('success', 'Planting record updated successfully.');
    }

    public function destroy(CropPlanting $planting)
    {
        $planting->delete();

        return redirect()->route('plantings.index')
            ->with('success', 'Planting record deleted successfully.');
    }

    private function applyFilters($query, array $filters)
    {
        if (!empty($filters['search'])) {
            $query->whereHas('crop', function ($q) use ($filters) {
                $q->where('name', 'like', '%' . $filters['search'] . '%');
            })->orWhere('seed_variety', 'like', '%' . $filters['search'] . '%')
              ->orWhere('planting_method', 'like', '%' . $filters['search'] . '%');
        }

        if (!empty($filters['crop_id'])) {
            $query->where('crop_id', $filters['crop_id']);
        }

        if (!empty($filters['planting_method'])) {
            $query->where('planting_method', $filters['planting_method']);
        }

        if (!empty($filters['from_date'])) {
            $query->where('planting_date', '>=', $filters['from_date']);
        }

        if (!empty($filters['to_date'])) {
            $query->where('planting_date', '<=', $filters['to_date']);
        }

        return $query;
    }
}
