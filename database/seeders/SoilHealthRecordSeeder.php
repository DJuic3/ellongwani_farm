<?php

namespace Database\Seeders;

use App\Models\Crop;
use App\Models\Farm;
use App\Models\SoilHealthRecord;
use App\Models\User;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class SoilHealthRecordSeeder extends Seeder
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
        $crops = Crop::where('farm_id', $farm->id)->get();
        
        if ($crops->isEmpty()) {
            $this->command->warn('No crops found. Please run CropSeeder first.');
            return;
        }

        $users = User::all();
        $recordedBy = $users->first();

        // Clear existing soil health records for this farm
        SoilHealthRecord::where('farm_id', $farm->id)->delete();

        $soilRecords = [];
        $fertilizers = [
            'NPK 15-15-15',
            'Urea',
            'DAP (Diammonium Phosphate)',
            'Compost',
            'Manure',
            'Potassium Sulfate',
            'Ammonium Nitrate',
            'Organic Fertilizer',
        ];
        $fertilizerUnits = ['kg', 'tons', 'bags'];

        foreach ($crops as $crop) {
            // Create 2-6 soil health records per crop (quarterly or monthly)
            $numRecords = rand(2, 6);
            
            for ($i = 0; $i < $numRecords; $i++) {
                $recordDate = Carbon::now()->subMonths(rand(0, 12))->subDays(rand(0, 30));
                
                // Soil pH (typically 5.5-7.5 for most crops)
                $phLevel = rand(55, 75) / 10;
                
                // Nutrient levels (ppm)
                $nitrogen = rand(20, 100);
                $phosphorus = rand(10, 50);
                $potassium = rand(100, 300);
                
                // Organic matter (percentage)
                $organicMatter = rand(200, 500) / 100; // 2-5%
                
                // Moisture content (percentage)
                $moistureContent = rand(1500, 3500) / 100; // 15-35%
                
                // Additional nutrients
                $nutrientAnalysis = [
                    'calcium' => rand(500, 2000),
                    'magnesium' => rand(100, 500),
                    'sulfur' => rand(20, 100),
                    'zinc' => rand(1, 10),
                    'iron' => rand(10, 50),
                ];
                
                // Some records have fertilizer applications
                $hasFertilizer = rand(0, 1);
                $fertilizerApplied = $hasFertilizer ? $fertilizers[array_rand($fertilizers)] : null;
                $fertilizerQuantity = $hasFertilizer ? rand(50, 500) / 10 : null;
                $fertilizerUnit = $hasFertilizer ? $fertilizerUnits[array_rand($fertilizerUnits)] : 'kg'; // Default to 'kg' even if no fertilizer
                $fertilizerDate = $hasFertilizer ? $recordDate->copy()->addDays(rand(0, 7)) : null;
                
                $soilRecords[] = [
                    'farm_id' => $farm->id,
                    'crop_id' => $crop->id,
                    'location' => $crop->location,
                    'record_date' => $recordDate,
                    'ph_level' => $phLevel,
                    'nitrogen' => $nitrogen,
                    'phosphorus' => $phosphorus,
                    'potassium' => $potassium,
                    'organic_matter' => $organicMatter,
                    'moisture_content' => $moistureContent,
                    'nutrient_analysis' => json_encode($nutrientAnalysis),
                    'fertilizer_applied' => $fertilizerApplied,
                    'fertilizer_quantity' => $fertilizerQuantity,
                    'fertilizer_unit' => $fertilizerUnit,
                    'fertilizer_date' => $fertilizerDate,
                    'notes' => rand(0, 1) ? 'Soil health is good, nutrients are balanced' : null,
                    'recorded_by' => $recordedBy ? $recordedBy->id : null,
                    'created_at' => $recordDate,
                    'updated_at' => $recordDate,
                ];
            }
        }

        // Insert in batches
        foreach (array_chunk($soilRecords, 100) as $chunk) {
            SoilHealthRecord::insert($chunk);
        }

        $this->command->info('Created ' . count($soilRecords) . ' soil health records for ' . $crops->count() . ' crops.');
    }
}

