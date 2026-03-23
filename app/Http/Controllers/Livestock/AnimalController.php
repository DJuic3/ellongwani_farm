<?php

namespace App\Http\Controllers\Livestock;

use App\Http\Controllers\Controller;
use App\Services\LivestockService;
use App\Services\NotificationService;
use App\Models\Animal;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AnimalController extends Controller
{
    public function __construct(
        private LivestockService $livestockService,
        private NotificationService $notificationService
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
        
        $filters = $request->only(['search', 'type', 'gender', 'status']);
        
        $baseQuery = Animal::where('farm_id', $farmId)
            ->with(['healthRecords' => function ($query) {
                $query->latest()->limit(1);
            }]);
        
        $filteredQuery = $this->applyFilters(clone $baseQuery, $filters);
        
        $animals = $filteredQuery
            ->orderBy('display_order')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        // Calculate stats from base query (unfiltered)
        $stats = [
            'total_animals' => (int) Animal::where('farm_id', $farmId)->sum('quantity'),
            'active_animals' => (int) Animal::where('farm_id', $farmId)->where('status', 'active')->sum('quantity'),
            'by_type' => Animal::where('farm_id', $farmId)
                ->select('type', DB::raw('SUM(quantity) as count'))
                ->groupBy('type')
                ->pluck('count', 'type')
                ->toArray(),
            'by_gender' => Animal::where('farm_id', $farmId)
                ->select('gender', DB::raw('SUM(quantity) as count'))
                ->whereNotNull('gender')
                ->groupBy('gender')
                ->pluck('count', 'gender')
                ->toArray(),
            'by_status' => Animal::where('farm_id', $farmId)
                ->select('status', DB::raw('SUM(quantity) as count'))
                ->groupBy('status')
                ->pluck('count', 'status')
                ->toArray(),
        ];

        return Inertia::render('Livestock/Animals/Index', [
            'animals' => $animals,
            'stats' => $stats,
            'filters' => $filters,
            'typeOptions' => [
                ['value' => 'cattle', 'label' => 'Cattle'],
                ['value' => 'poultry', 'label' => 'Poultry'],
                ['value' => 'goat', 'label' => 'Goat'],
                ['value' => 'pig', 'label' => 'Pig'],
                ['value' => 'sheep', 'label' => 'Sheep'],
                ['value' => 'other', 'label' => 'Other'],
            ],
            'genderOptions' => [
                ['value' => 'male', 'label' => 'Male'],
                ['value' => 'female', 'label' => 'Female'],
                ['value' => 'castrated', 'label' => 'Castrated'],
            ],
            'statusOptions' => [
                ['value' => 'active', 'label' => 'Active'],
                ['value' => 'sold', 'label' => 'Sold'],
                ['value' => 'deceased', 'label' => 'Deceased'],
                ['value' => 'transferred', 'label' => 'Transferred'],
            ],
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
            'quantity' => 'nullable|integer|min:1|max:1000000',
            'gender' => 'nullable|in:male,female,castrated',
            'date_of_birth' => 'nullable|date',
            'date_acquired' => 'nullable|date',
            'location' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $validated['quantity'] = (int) ($validated['quantity'] ?? 1);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }
        
        $animal = $this->livestockService->createAnimal(
            $validated,
            $farmId
        );

        // Send notification for new animal
        $animalName = $animal->name ?: $animal->animal_id;
        $animalLabel = $animal->quantity > 1 ? "{$animalName} ({$animal->quantity})" : $animalName;
        $this->notificationService->notifyNewAnimal(
            $farmId,
            $animalLabel,
            ucfirst($animal->type),
            $request->user()->id
        );

        // Broadcast data update
        event(new DataUpdated($farmId, 'animal', ['id' => $animal->id]));

        return redirect()->route('animals.show', $animal->id)
            ->with('success', 'Animal created successfully.');
    }

    public function reorder(Request $request)
    {
        $farmId = $request->user()->current_farm_id;
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $orders = $request->input('orders', []);
        if (!is_array($orders) || empty($orders)) {
            return back()->withErrors(['orders' => 'No order changes were provided.']);
        }

        $animalIds = Animal::where('farm_id', $farmId)->pluck('id')->all();
        $validIds = array_flip($animalIds);

        DB::transaction(function () use ($orders, $validIds) {
            foreach ($orders as $id => $orderValue) {
                $animalId = (int) $id;
                $displayOrder = (int) $orderValue;

                if (!isset($validIds[$animalId]) || $displayOrder < 1) {
                    continue;
                }

                Animal::where('id', $animalId)->update([
                    'display_order' => $displayOrder,
                ]);
            }
        });

        return back()->with('success', 'Animal list order updated.');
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
            'quantity' => 'nullable|integer|min:1|max:1000000',
            'gender' => 'nullable|in:male,female,castrated',
            'date_of_birth' => 'nullable|date',
            'date_acquired' => 'nullable|date',
            'location' => 'nullable|string|max:255',
            'status' => 'required|in:active,sold,deceased,transferred',
            'notes' => 'nullable|string',
        ]);

        $validated['quantity'] = (int) ($validated['quantity'] ?? 1);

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

    private function applyFilters($query, array $filters)
    {
        if (!empty($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('animal_id', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('breed', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('location', 'like', '%' . $filters['search'] . '%');
            });
        }

        if (!empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        if (!empty($filters['gender'])) {
            $query->where('gender', $filters['gender']);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query;
    }
}
