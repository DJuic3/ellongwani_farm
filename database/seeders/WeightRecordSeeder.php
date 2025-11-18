<?php

namespace Database\Seeders;

use App\Models\Animal;
use App\Models\WeightRecord;
use App\Models\Farm;
use App\Models\User;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class WeightRecordSeeder extends Seeder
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
        $animals = Animal::where('farm_id', $farm->id)->where('status', 'active')->get();
        
        if ($animals->isEmpty()) {
            $this->command->warn('No animals found. Please run AnimalSeeder first.');
            return;
        }

        $users = User::all();
        $recordedBy = $users->first();

        // Clear existing weight records for this farm
        WeightRecord::where('farm_id', $farm->id)->delete();

        $weightRecords = [];
        $weighingPurposes = ['routine', 'pre_breeding', 'pre_slaughter', 'health_check', 'other'];
        $times = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'];

        foreach ($animals as $animal) {
            // Create weight records (monthly for the last 12 months, or more frequent for younger animals)
            $animalAge = $animal->date_of_birth ? Carbon::parse($animal->date_of_birth)->diffInMonths(now()) : 12;
            $numRecords = $animalAge < 12 ? rand(12, 24) : rand(6, 12); // More frequent for younger animals
            
            // Base weight varies by type and age
            $baseWeight = match($animal->type) {
                'cattle' => rand(200, 800), // kg
                'poultry' => rand(1, 5), // kg
                'goat' => rand(20, 80), // kg
                'pig' => rand(50, 200), // kg
                'sheep' => rand(30, 100), // kg
                default => rand(50, 300),
            };
            
            // Weight increases over time for growing animals
            $weightGrowth = $animalAge < 12 ? rand(5, 20) : 0;
            
            for ($i = 0; $i < $numRecords; $i++) {
                $weighingDate = Carbon::now()->subMonths(rand(0, 12))->subDays(rand(0, 30));
                $weighingTime = $times[array_rand($times)];
                $weighingPurpose = $weighingPurposes[array_rand($weighingPurposes)];
                
                // Weight varies slightly (±5%) and grows over time
                $weightVariation = $baseWeight * (1 + (rand(-5, 5) / 100));
                $ageWeight = $baseWeight + ($weightGrowth * ($numRecords - $i) / $numRecords);
                $weight = max(1, round($ageWeight + $weightVariation - $baseWeight, 2));
                
                $unit = 'kg';
                
                $weightRecords[] = [
                    'farm_id' => $farm->id,
                    'animal_id' => $animal->id,
                    'weighing_date' => $weighingDate,
                    'weighing_time' => $weighingTime,
                    'weight' => $weight,
                    'unit' => $unit,
                    'weighing_purpose' => $weighingPurpose,
                    'notes' => rand(0, 3) === 0 ? 'Normal weight for age' : null,
                    'recorded_by' => $recordedBy ? $recordedBy->id : null,
                    'created_at' => $weighingDate,
                    'updated_at' => $weighingDate,
                ];
            }
        }

        // Insert in batches
        foreach (array_chunk($weightRecords, 200) as $chunk) {
            WeightRecord::insert($chunk);
        }

        $this->command->info('Created ' . count($weightRecords) . ' weight records for ' . $animals->count() . ' animals.');
    }
}

