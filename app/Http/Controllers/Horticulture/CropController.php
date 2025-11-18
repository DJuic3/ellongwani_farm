<?php

namespace App\Http\Controllers\Horticulture;

use App\Http\Controllers\Controller;
use App\Services\HorticultureService;
use App\Models\Crop;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CropController extends Controller
{
    public function __construct(
        private HorticultureService $horticultureService
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Horticulture/Crops/Index', [
                'noFarm' => true,
                'crops' => [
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
        
        $crops = Crop::where('farm_id', $farmId)
            ->with(['plantings' => function ($query) {
                $query->latest()->limit(1);
            }])
            ->latest()
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_crops' => Crop::where('farm_id', $farmId)->count(),
            'by_status' => Crop::where('farm_id', $farmId)
                ->selectRaw('status, count(*) as count')
                ->groupBy('status')
                ->pluck('count', 'status')
                ->toArray(),
            'total_area' => Crop::where('farm_id', $farmId)->sum('area'),
            'active_crops' => Crop::where('farm_id', $farmId)
                ->whereIn('status', ['planted', 'growing'])
                ->count(),
        ];

        return Inertia::render('Horticulture/Crops/Index', [
            'crops' => $crops,
            'stats' => $stats,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Horticulture/Crops/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'variety' => 'nullable|string|max:255',
            'location' => 'required|string|max:255',
            'area' => 'nullable|numeric|min:0',
            'area_unit' => 'nullable|string|max:20',
            'status' => 'required|in:planned,planted,growing,harvested,removed',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }
        
        $crop = $this->horticultureService->createCrop(
            $validated,
            $farmId
        );

        // Broadcast data update
        event(new DataUpdated($farmId, 'crop', ['id' => $crop->id]));

        return redirect()->route('crops.show', $crop->id)
            ->with('success', 'Crop created successfully.');
    }

    public function show(Crop $crop): Response
    {
        $crop->load([
            'plantings',
            'soilHealthRecords' => function ($query) {
                $query->latest()->limit(10);
            },
            'irrigationRecords' => function ($query) {
                $query->latest()->limit(10);
            },
            'pestDiseaseRecords' => function ($query) {
                $query->latest()->limit(10);
            },
            'yieldRecords' => function ($query) {
                $query->latest()->limit(10);
            },
        ]);

        return Inertia::render('Horticulture/Crops/Show', [
            'crop' => $crop,
        ]);
    }

    public function edit(Crop $crop): Response
    {
        return Inertia::render('Horticulture/Crops/Edit', [
            'crop' => $crop,
        ]);
    }

    public function update(Request $request, Crop $crop)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'variety' => 'nullable|string|max:255',
            'location' => 'required|string|max:255',
            'area' => 'nullable|numeric|min:0',
            'area_unit' => 'nullable|string|max:20',
            'status' => 'required|in:planned,planted,growing,harvested,removed',
            'notes' => 'nullable|string',
        ]);

        $crop->update($validated);

        // Broadcast data update
        event(new DataUpdated($crop->farm_id, 'crop', ['id' => $crop->id]));

        return redirect()->route('crops.show', $crop->id)
            ->with('success', 'Crop updated successfully.');
    }

    public function destroy(Crop $crop)
    {
        $crop->delete();

        return redirect()->route('crops.index')
            ->with('success', 'Crop deleted successfully.');
    }
}
