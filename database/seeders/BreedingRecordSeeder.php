<?php

namespace Database\Seeders;

use App\Models\Animal;
use App\Models\BreedingRecord;
use App\Models\Farm;
use App\Models\User;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class BreedingRecordSeeder extends Seeder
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
        
        // Get female animals for breeding
        $femaleAnimals = Animal::where('farm_id', $farm->id)
            ->where('status', 'active')
            ->where('gender', 'female')
            ->whereIn('type', ['cattle', 'goat', 'pig', 'sheep'])
            ->get();
        
        // Get male animals for breeding
        $maleAnimals = Animal::where('farm_id', $farm->id)
            ->where('status', 'active')
            ->where('gender', 'male')
            ->whereIn('type', ['cattle', 'goat', 'pig', 'sheep'])
            ->get();
        
        if ($femaleAnimals->isEmpty() || $maleAnimals->isEmpty()) {
            $this->command->warn('Not enough animals for breeding records. Please run AnimalSeeder first.');
            return;
        }

        $users = User::all();
        $recordedBy = $users->first();

        // Clear existing breeding records for this farm
        BreedingRecord::where('farm_id', $farm->id)->delete();

        $breedingRecords = [];
        $breedingMethods = ['natural', 'artificial_insemination', 'embryo_transfer'];
        
        // Group animals by type
        $femalesByType = $femaleAnimals->groupBy('type');
        $malesByType = $maleAnimals->groupBy('type');

        // Create breeding records (1-3 per female animal)
        foreach ($femalesByType as $type => $females) {
            $males = $malesByType->get($type, collect());
            
            if ($males->isEmpty()) {
                continue;
            }

            foreach ($females as $female) {
                $numRecords = rand(1, 3);
                
                for ($i = 0; $i < $numRecords; $i++) {
                    $male = $males->random();
                    $breedingMethod = $breedingMethods[array_rand($breedingMethods)];
                    
                    // Breeding date in the past
                    $breedingDate = Carbon::now()->subMonths(rand(1, 18))->subDays(rand(0, 30));
                    
                    // Expected due date (varies by animal type)
                    $gestationDays = match($type) {
                        'cattle' => 280,
                        'goat' => 150,
                        'pig' => 114,
                        'sheep' => 150,
                        default => 280,
                    };
                    
                    $expectedDueDate = $breedingDate->copy()->addDays($gestationDays);
                    
                    // Some records have actual due dates (if breeding was successful)
                    $isSuccessful = rand(0, 1);
                    $actualDueDate = $isSuccessful ? $expectedDueDate->copy()->addDays(rand(-7, 7)) : null;
                    
                    // Pregnancy status
                    $pregnancyStatus = $isSuccessful 
                        ? ['pregnant', 'pregnant', 'pregnant', 'not_pregnant'][array_rand(['pregnant', 'pregnant', 'pregnant', 'not_pregnant'])]
                        : ['not_pregnant', 'unknown'][array_rand(['not_pregnant', 'unknown'])];
                    
                    $pregnancyCheckDate = $breedingDate->copy()->addDays(rand(30, 60));
                    
                    // Offspring count (varies by type)
                    $offspringCount = match($type) {
                        'cattle' => 1,
                        'goat' => rand(1, 3),
                        'pig' => rand(6, 12),
                        'sheep' => rand(1, 3),
                        default => 1,
                    };
                    
                    $breedingRecords[] = [
                        'farm_id' => $farm->id,
                        'female_animal_id' => $female->id,
                        'male_animal_id' => $male->id,
                        'breeding_date' => $breedingDate,
                        'breeding_method' => $breedingMethod,
                        'expected_due_date' => $expectedDueDate,
                        'actual_due_date' => $actualDueDate,
                        'pregnancy_status' => $pregnancyStatus,
                        'pregnancy_check_date' => $pregnancyCheckDate,
                        'offspring_count' => $pregnancyStatus === 'pregnant' ? $offspringCount : 0,
                        'notes' => rand(0, 1) ? 'Breeding successful. Monitoring pregnancy.' : null,
                        'recorded_by' => $recordedBy ? $recordedBy->id : null,
                        'created_at' => $breedingDate,
                        'updated_at' => $breedingDate,
                    ];
                }
            }
        }

        // Insert in batches
        foreach (array_chunk($breedingRecords, 50) as $chunk) {
            BreedingRecord::insert($chunk);
        }

        $this->command->info('Created ' . count($breedingRecords) . ' breeding records.');
    }
}

