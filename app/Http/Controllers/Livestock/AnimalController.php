<?php

namespace App\Http\Controllers\Livestock;

use App\Http\Controllers\Controller;
use App\Services\LivestockService;
use App\Models\Animal;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AnimalController extends Controller
{
    public function __construct(
        private LivestockService $livestockService
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Livestock/Animals/Index', [
                'noFarm' => true,
                'animals' => [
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
        
        $animals = Animal::where('farm_id', $farmId)
            ->with(['healthRecords' => function ($query) {
                $query->latest()->limit(1);
            }])
            ->latest()
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_animals' => Animal::where('farm_id', $farmId)->count(),
            'active_animals' => Animal::where('farm_id', $farmId)->where('status', 'active')->count(),
            'by_type' => Animal::where('farm_id', $farmId)
                ->select('type', DB::raw('count(*) as count'))
                ->groupBy('type')
                ->pluck('count', 'type')
                ->toArray(),
            'by_gender' => Animal::where('farm_id', $farmId)
                ->select('gender', DB::raw('count(*) as count'))
                ->whereNotNull('gender')
                ->groupBy('gender')
                ->pluck('count', 'gender')
                ->toArray(),
            'by_status' => Animal::where('farm_id', $farmId)
                ->select('status', DB::raw('count(*) as count'))
                ->groupBy('status')
                ->pluck('count', 'status')
                ->toArray(),
        ];

        return Inertia::render('Livestock/Animals/Index', [
            'animals' => $animals,
            'stats' => $stats,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Livestock/Animals/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'nullable|string|max:255',
            'type' => 'required|in:cattle,poultry,goat,pig,sheep,other',
            'breed' => 'nullable|string|max:255',
            'gender' => 'nullable|in:male,female,castrated',
            'date_of_birth' => 'nullable|date',
            'date_acquired' => 'nullable|date',
            'location' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }
        
        $animal = $this->livestockService->createAnimal(
            $validated,
            $farmId
        );

        // Broadcast data update
        event(new DataUpdated($farmId, 'animal', ['id' => $animal->id]));

        return redirect()->route('animals.show', $animal->id)
            ->with('success', 'Animal created successfully.');
    }

    public function show(Animal $animal): Response
    {
        $animal->load([
            'healthRecords',
            'feedingRecords' => function ($query) {
                $query->latest()->limit(10);
            },
            'breedingRecords',
            'productionRecords' => function ($query) {
                $query->latest()->limit(10);
            },
            'weightRecords' => function ($query) {
                $query->latest()->limit(10);
            },
        ]);

        return Inertia::render('Livestock/Animals/Show', [
            'animal' => $animal,
        ]);
    }

    public function edit(Animal $animal): Response
    {
        return Inertia::render('Livestock/Animals/Edit', [
            'animal' => $animal,
        ]);
    }

    public function update(Request $request, Animal $animal)
    {
        $validated = $request->validate([
            'name' => 'nullable|string|max:255',
            'type' => 'required|in:cattle,poultry,goat,pig,sheep,other',
            'breed' => 'nullable|string|max:255',
            'gender' => 'nullable|in:male,female,castrated',
            'date_of_birth' => 'nullable|date',
            'date_acquired' => 'nullable|date',
            'location' => 'nullable|string|max:255',
            'status' => 'required|in:active,sold,deceased,transferred',
            'notes' => 'nullable|string',
        ]);

        $this->livestockService->updateAnimal($animal, $validated);

        // Broadcast data update
        event(new DataUpdated($animal->farm_id, 'animal', ['id' => $animal->id]));

        return redirect()->route('animals.show', $animal->id)
            ->with('success', 'Animal updated successfully.');
    }

    public function destroy(Animal $animal)
    {
        $animal->delete();

        return redirect()->route('animals.index')
            ->with('success', 'Animal deleted successfully.');
    }
}
