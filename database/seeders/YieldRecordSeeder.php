<?php

namespace Database\Seeders;

use App\Models\Crop;
use App\Models\CropPlanting;
use App\Models\Farm;
use App\Models\User;
use App\Models\YieldRecord;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class YieldRecordSeeder extends Seeder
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

        $plantings = CropPlanting::where('farm_id', $farm->id)->get();
        $users = User::all();
        $harvestedBy = $users->first();

        // Clear existing yield records for this farm
        YieldRecord::where('farm_id', $farm->id)->delete();

        $yieldRecords = [];
        $qualityGrades = ['excellent', 'good', 'fair', 'poor'];
        $yieldUnits = ['kg', 'tons', 'bags', 'bales'];
        $areaUnits = ['hectares', 'acres'];
        $currencies = ['USD', 'ZAR', 'ZIG'];
        $storageLocations = ['Warehouse A', 'Warehouse B', 'Storage Shed 1', 'Storage Shed 2', 'Cold Storage'];

        // Expected yields per hectare (varies by crop type)
        $expectedYields = [
            'Maize' => ['min' => 3000, 'max' => 8000], // kg/ha
            'Wheat' => ['min' => 2500, 'max' => 6000],
            'Sorghum' => ['min' => 2000, 'max' => 5000],
            'Barley' => ['min' => 2000, 'max' => 5000],
            'Beans' => ['min' => 1000, 'max' => 2500],
            'Soybeans' => ['min' => 1500, 'max' => 3500],
            'Groundnuts' => ['min' => 1500, 'max' => 3000],
            'Peas' => ['min' => 2000, 'max' => 4000],
            'Tomatoes' => ['min' => 20000, 'max' => 50000],
            'Cabbage' => ['min' => 15000, 'max' => 30000],
            'Onions' => ['min' => 10000, 'max' => 25000],
            'Carrots' => ['min' => 15000, 'max' => 35000],
            'Potatoes' => ['min' => 15000, 'max' => 40000],
            'Cotton' => ['min' => 800, 'max' => 2000], // kg/ha
            'Tobacco' => ['min' => 1500, 'max' => 3000],
            'Sunflower' => ['min' => 1500, 'max' => 3500],
        ];

        foreach ($crops as $crop) {
            // Only create yield records for harvested crops
            if ($crop->status !== 'harvested') {
                continue;
            }

            // Find related plantings
            $cropPlantings = $plantings->where('crop_id', $crop->id)->whereNotNull('actual_harvest_date');
            
            // Create 1-3 yield records per crop (for different harvests or partial harvests)
            $numRecords = max(1, min(3, $cropPlantings->count()));
            
            for ($i = 0; $i < $numRecords; $i++) {
                // Get planting if available
                $planting = $cropPlantings->isNotEmpty() ? $cropPlantings->random() : null;
                
                // Harvest date
                $harvestDate = $planting && $planting->actual_harvest_date
                    ? Carbon::parse($planting->actual_harvest_date)
                    : Carbon::now()->subMonths(rand(0, 6))->subDays(rand(0, 30));
                
                // Calculate yield based on crop type
                $yieldRange = $expectedYields[$crop->name] ?? ['min' => 1000, 'max' => 5000];
                $yieldPerHectare = rand($yieldRange['min'], $yieldRange['max']);
                
                // Area harvested (partial or full)
                $areaHarvested = $crop->area ? ($crop->area * rand(50, 100) / 100) : rand(5, 50);
                $areaUnit = $areaUnits[array_rand($areaUnits)];
                
                // Total yield
                $yieldQuantity = ($yieldPerHectare * $areaHarvested) / 1000; // Convert to tons
                $yieldUnit = $yieldUnits[array_rand($yieldUnits)];
                
                // Yield per area
                $yieldPerArea = $areaHarvested > 0 ? $yieldQuantity / $areaHarvested : 0;
                
                $qualityGrade = $qualityGrades[array_rand($qualityGrades)];
                
                // Market price (varies by crop and quality)
                $basePrices = [
                    'Maize' => 200,
                    'Wheat' => 250,
                    'Tomatoes' => 500,
                    'Cotton' => 1500,
                    'Tobacco' => 3000,
                ];
                $basePrice = $basePrices[$crop->name] ?? 300;
                $marketPrice = $basePrice * (1 + (rand(-20, 20) / 100)); // ±20% variation
                $currency = $currencies[array_rand($currencies)];
                
                $storageLocation = $storageLocations[array_rand($storageLocations)];
                
                $yieldRecords[] = [
                    'farm_id' => $farm->id,
                    'crop_id' => $crop->id,
                    'planting_id' => $planting ? $planting->id : null,
                    'harvest_date' => $harvestDate,
                    'yield_quantity' => $yieldQuantity,
                    'yield_unit' => $yieldUnit,
                    'area_harvested' => $areaHarvested,
                    'area_unit' => $areaUnit,
                    'yield_per_area' => $yieldPerArea,
                    'quality_grade' => $qualityGrade,
                    'market_price' => $marketPrice,
                    'currency' => $currency,
                    'storage_location' => $storageLocation,
                    'notes' => rand(0, 1) ? 'Good harvest, quality meets expectations' : null,
                    'harvested_by' => $harvestedBy ? $harvestedBy->id : null,
                    'created_at' => $harvestDate,
                    'updated_at' => $harvestDate,
                ];
            }
        }

        // Insert in batches
        foreach (array_chunk($yieldRecords, 50) as $chunk) {
            YieldRecord::insert($chunk);
        }

        $this->command->info('Created ' . count($yieldRecords) . ' yield records for ' . $crops->where('status', 'harvested')->count() . ' harvested crops.');
    }
}

