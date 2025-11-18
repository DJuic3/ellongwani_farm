<?php

namespace Database\Seeders;

use App\Models\Animal;
use App\Models\AnimalHealthRecord;
use App\Models\Farm;
use App\Models\User;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class AnimalHealthRecordSeeder extends Seeder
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
        $veterinarian = $users->first();

        // Clear existing health records for this farm
        AnimalHealthRecord::where('farm_id', $farm->id)->delete();

        $healthRecords = [];
        $conditions = [
            'healthy' => ['Routine Checkup', 'Vaccination', 'Deworming', 'Health Assessment'],
            'sick' => ['Respiratory Infection', 'Digestive Issues', 'Fever', 'Parasites', 'Skin Condition'],
            'injured' => ['Leg Injury', 'Wound', 'Lameness', 'Bruise'],
            'recovering' => ['Post-Surgery', 'Recovery from Illness', 'Healing Wound'],
            'quarantine' => ['New Arrival', 'Suspected Disease', 'Isolation Period'],
        ];

        $medications = [
            'Antibiotic Injection',
            'Antibiotic Oral',
            'Vaccine',
            'Dewormer',
            'Vitamin Supplement',
            'Anti-inflammatory',
            'Pain Relief',
            'Antiseptic',
        ];

        // Create health records for each animal (2-5 records per animal)
        foreach ($animals as $animal) {
            $numRecords = rand(2, 5);
            
            for ($i = 0; $i < $numRecords; $i++) {
                $healthStatus = ['healthy', 'sick', 'injured', 'recovering', 'quarantine'][array_rand(['healthy', 'sick', 'injured', 'recovering', 'quarantine'])];
                $condition = $conditions[$healthStatus][array_rand($conditions[$healthStatus])];
                
                $recordDate = Carbon::now()->subDays(rand(0, 180));
                $hasTreatment = in_array($healthStatus, ['sick', 'injured', 'recovering']);
                
                $treatmentStartDate = $hasTreatment ? $recordDate->copy()->addDays(rand(0, 2)) : null;
                $treatmentEndDate = $hasTreatment && $treatmentStartDate 
                    ? $treatmentStartDate->copy()->addDays(rand(3, 14)) 
                    : null;

                $cost = $hasTreatment ? rand(500, 5000) / 100 : (rand(100, 1000) / 100);
                
                $healthRecords[] = [
                    'farm_id' => $farm->id,
                    'animal_id' => $animal->id,
                    'record_date' => $recordDate,
                    'health_status' => $healthStatus,
                    'condition' => $condition,
                    'symptoms' => $healthStatus === 'sick' ? ['Loss of appetite', 'Lethargy', 'Coughing', 'Fever'][array_rand(['Loss of appetite', 'Lethargy', 'Coughing', 'Fever'])] : null,
                    'diagnosis' => $hasTreatment ? 'Diagnosed with ' . strtolower($condition) . '. Treatment prescribed.' : 'Routine health check - all normal.',
                    'treatment' => $hasTreatment ? 'Administered ' . $medications[array_rand($medications)] . ' as prescribed.' : null,
                    'medication' => $hasTreatment ? $medications[array_rand($medications)] : null,
                    'medication_dosage' => $hasTreatment ? rand(10, 500) / 10 : null,
                    'medication_unit' => $hasTreatment ? ['ml', 'mg', 'tablets', 'dose'][array_rand(['ml', 'mg', 'tablets', 'dose'])] : null,
                    'treatment_start_date' => $treatmentStartDate,
                    'treatment_end_date' => $treatmentEndDate,
                    'veterinarian_id' => $veterinarian ? $veterinarian->id : null,
                    'cost' => $cost,
                    'cost_currency' => 'USD',
                    'notes' => rand(0, 1) ? 'Animal responding well to treatment.' : null,
                    'created_at' => $recordDate,
                    'updated_at' => $recordDate,
                ];
            }
        }

        // Insert in batches
        foreach (array_chunk($healthRecords, 100) as $chunk) {
            AnimalHealthRecord::insert($chunk);
        }

        $this->command->info('Created ' . count($healthRecords) . ' health records for ' . $animals->count() . ' animals.');
    }
}

