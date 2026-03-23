<?php

namespace App\Services;

use App\Models\Animal;
use App\Models\Farm;
use App\Models\AnimalHealthRecord;
use App\Models\AnimalFeedingRecord;
use App\Models\BreedingRecord;
use App\Models\ProductionRecord;
use App\Models\WeightRecord;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class LivestockService
{
    /**
     * Create a new animal
     */
    public function createAnimal(array $data, int $farmId): Animal
    {
        return DB::transaction(function () use ($data, $farmId) {
            $data['farm_id'] = $farmId;
            if (!isset($data['display_order'])) {
                $nextOrder = (int) Animal::where('farm_id', $farmId)->max('display_order') + 1;
                $data['display_order'] = $nextOrder > 0 ? $nextOrder : 1;
            }
            $animal = Animal::create($data);
            
            Log::info("Animal created: {$animal->animal_id}");
            
            return $animal;
        });
    }

    /**
     * Update animal information
     */
    public function updateAnimal(Animal $animal, array $data): Animal
    {
        return DB::transaction(function () use ($animal, $data) {
            $animal->update($data);
            
            Log::info("Animal updated: {$animal->animal_id}");
            
            return $animal->fresh();
        });
    }

    /**
     * Record animal health
     */
    public function recordHealth(array $data, int $farmId, int $animalId): AnimalHealthRecord
    {
        return DB::transaction(function () use ($data, $farmId, $animalId) {
            $data['farm_id'] = $farmId;
            $data['animal_id'] = $animalId;
            
            $healthRecord = AnimalHealthRecord::create($data);
            
            // Update animal status if needed
            if (isset($data['health_status'])) {
                // Could trigger alerts here
            }
            
            return $healthRecord;
        });
    }

    /**
     * Record feeding
     */
    public function recordFeeding(array $data, int $farmId, ?int $animalId = null): AnimalFeedingRecord
    {
        return DB::transaction(function () use ($data, $farmId, $animalId) {
            $data['farm_id'] = $farmId;
            if ($animalId) {
                $data['animal_id'] = $animalId;
            }
            
            return AnimalFeedingRecord::create($data);
        });
    }

    /**
     * Record breeding
     */
    public function recordBreeding(array $data, int $farmId, int $femaleAnimalId): BreedingRecord
    {
        return DB::transaction(function () use ($data, $farmId, $femaleAnimalId) {
            $data['farm_id'] = $farmId;
            $data['female_animal_id'] = $femaleAnimalId;
            
            return BreedingRecord::create($data);
        });
    }

    /**
     * Record production (milk, eggs, etc.)
     */
    public function recordProduction(array $data, int $farmId, int $animalId): ProductionRecord
    {
        return DB::transaction(function () use ($data, $farmId, $animalId) {
            $data['farm_id'] = $farmId;
            $data['animal_id'] = $animalId;
            
            return ProductionRecord::create($data);
        });
    }

    /**
     * Record weight
     */
    public function recordWeight(array $data, int $farmId, int $animalId): WeightRecord
    {
        return DB::transaction(function () use ($data, $farmId, $animalId) {
            $data['farm_id'] = $farmId;
            $data['animal_id'] = $animalId;
            
            return WeightRecord::create($data);
        });
    }

    /**
     * Get animal statistics for a farm
     */
    public function getFarmStatistics(int $farmId): array
    {
        $animals = Animal::where('farm_id', $farmId)
            ->where('status', 'active')
            ->get();

        return [
            'total_animals' => (int) $animals->sum('quantity'),
            'by_type' => $animals->groupBy('type')->map(fn ($group) => (int) $group->sum('quantity')),
            'by_gender' => $animals->groupBy('gender')->map(fn ($group) => (int) $group->sum('quantity')),
            'health_status' => $this->getHealthStatistics($farmId),
            'production_summary' => $this->getProductionSummary($farmId),
        ];
    }

    /**
     * Get health statistics
     */
    private function getHealthStatistics(int $farmId): array
    {
        $healthRecords = AnimalHealthRecord::where('farm_id', $farmId)
            ->where('record_date', '>=', now()->subDays(30))
            ->get();

        return [
            'healthy' => $healthRecords->where('health_status', 'healthy')->count(),
            'sick' => $healthRecords->where('health_status', 'sick')->count(),
            'injured' => $healthRecords->where('health_status', 'injured')->count(),
            'recovering' => $healthRecords->where('health_status', 'recovering')->count(),
        ];
    }

    /**
     * Get production summary
     */
    private function getProductionSummary(int $farmId): array
    {
        $productionRecords = ProductionRecord::where('farm_id', $farmId)
            ->where('record_date', '>=', now()->subDays(30))
            ->get();

        return [
            'total_production' => $productionRecords->sum('quantity'),
            'by_type' => $productionRecords->groupBy('production_type')
                ->map(function ($records) {
                    return $records->sum('quantity');
                }),
        ];
    }
}

