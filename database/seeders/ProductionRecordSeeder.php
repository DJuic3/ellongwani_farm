<?php

namespace Database\Seeders;

use App\Models\Animal;
use App\Models\ProductionRecord;
use App\Models\Farm;
use App\Models\User;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class ProductionRecordSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $farms = Farm::all();
        
        if ($farms->isEmpty()) {
            $this->command->warn('No farms found. Please run FarmSeeder first.');
            return;
        }

        $farm = $farms->first();
        
        // Get animals that can produce (female animals and specific types)
        $producingAnimals = Animal::where('farm_id', $farm->id)
            ->where('status', 'active')
            ->where(function ($query) {
                $query->where('gender', 'female')
                    ->orWhere('type', 'poultry'); // Poultry can be either gender for eggs
            })
            ->get();
        
        if ($producingAnimals->isEmpty()) {
            $this->command->warn('No producing animals found. Please run AnimalSeeder first.');
            return;
        }

        $users = User::all();
        $recordedBy = $users->first();

        // Clear existing production records for this farm
        ProductionRecord::where('farm_id', $farm->id)->delete();

        $productionRecords = [];
        $qualityGrades = ['excellent', 'good', 'fair', 'poor'];

        foreach ($producingAnimals as $animal) {
            // Determine production type based on animal type
            $productionTypes = match($animal->type) {
                'cattle' => ['milk'],
                'poultry' => ['eggs'],
                'goat' => ['milk'],
                'sheep' => ['wool', 'milk'],
                default => ['milk', 'other'],
            };

            $productionType = $productionTypes[array_rand($productionTypes)];
            
            // Create daily production records for the last 90 days
            $numRecords = rand(30, 90);
            
            for ($i = 0; $i < $numRecords; $i++) {
                $recordDate = Carbon::now()->subDays(rand(0, 90));
                
                // Production quantities vary by type
                $quantity = match($productionType) {
                    'milk' => match($animal->type) {
                        'cattle' => rand(1000, 3000) / 10, // 10-30 liters
                        'goat' => rand(200, 800) / 10, // 2-8 liters
                        'sheep' => rand(100, 500) / 10, // 1-5 liters
                        default => rand(500, 2000) / 10,
                    },
                    'eggs' => rand(1, 3), // 1-3 eggs per day
                    'wool' => rand(200, 800) / 10, // 2-8 kg
                    default => rand(100, 1000) / 10,
                };
                
                $unit = match($productionType) {
                    'milk' => 'liters',
                    'eggs' => 'pieces',
                    'wool' => 'kg',
                    default => 'kg',
                };
                
                $qualityGrade = $qualityGrades[array_rand($qualityGrades)];
                
                $productionRecords[] = [
                    'farm_id' => $farm->id,
                    'animal_id' => $animal->id,
                    'record_date' => $recordDate,
                    'production_type' => $productionType,
                    'quantity' => $quantity,
                    'unit' => $unit,
                    'quality_grade' => $qualityGrade,
                    'notes' => rand(0, 3) === 0 ? 'Normal production' : null,
                    'recorded_by' => $recordedBy ? $recordedBy->id : null,
                    'created_at' => $recordDate,
                    'updated_at' => $recordDate,
                ];
            }
        }

        // Insert in batches
        foreach (array_chunk($productionRecords, 200) as $chunk) {
            ProductionRecord::insert($chunk);
        }

        $this->command->info('Created ' . count($productionRecords) . ' production records for ' . $producingAnimals->count() . ' animals.');
    }
}

