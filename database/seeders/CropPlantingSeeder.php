<?php

namespace Database\Seeders;

use App\Models\Crop;
use App\Models\CropPlanting;
use App\Models\Farm;
use App\Models\User;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class CropPlantingSeeder extends Seeder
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
        $plantedBy = $users->first();

        // Clear existing plantings for this farm
        CropPlanting::where('farm_id', $farm->id)->delete();

        $plantings = [];
        $plantingMethods = ['Direct Seeding', 'Transplanting', 'Broadcast Seeding', 'Row Planting', 'Hill Planting'];
        $seedUnits = ['kg', 'bags', 'tons'];
        $spacingUnits = ['cm', 'inches', 'meters'];

        // Growth periods in days (varies by crop type)
        $growthPeriods = [
            'Maize' => 90,
            'Wheat' => 120,
            'Sorghum' => 100,
            'Barley' => 110,
            'Beans' => 70,
            'Soybeans' => 100,
            'Groundnuts' => 120,
            'Peas' => 80,
            'Tomatoes' => 90,
            'Cabbage' => 80,
            'Onions' => 120,
            'Carrots' => 75,
            'Potatoes' => 100,
            'Cotton' => 150,
            'Tobacco' => 120,
            'Sunflower' => 100,
            'Citrus' => null, // Perennial
            'Mangoes' => null, // Perennial
            'Avocados' => null, // Perennial
        ];

        foreach ($crops as $crop) {
            // Create 1-3 planting records per crop
            $numPlantings = rand(1, 3);
            
            for ($i = 0; $i < $numPlantings; $i++) {
                // Planting date in the past
                $plantingDate = Carbon::now()->subMonths(rand(0, 12))->subDays(rand(0, 30));
                
                // Calculate expected harvest date
                $growthPeriod = $growthPeriods[$crop->name] ?? 90;
                $expectedHarvestDate = $growthPeriod ? $plantingDate->copy()->addDays($growthPeriod) : null;
                
                // Some plantings have actual harvest dates
                $isHarvested = rand(0, 1) && $expectedHarvestDate && $expectedHarvestDate->isPast();
                $actualHarvestDate = $isHarvested 
                    ? $expectedHarvestDate->copy()->addDays(rand(-7, 14)) 
                    : null;
                
                $seedQuantity = rand(50, 500) / 10; // 5-50 kg/bags
                $seedUnit = $seedUnits[array_rand($seedUnits)];
                $seedVariety = $crop->variety ?? 'Standard';
                $plantingMethod = $plantingMethods[array_rand($plantingMethods)];
                $spacing = rand(20, 100); // 20-100 cm
                $spacingUnit = $spacingUnits[array_rand($spacingUnits)];
                
                $plantings[] = [
                    'farm_id' => $farm->id,
                    'crop_id' => $crop->id,
                    'planting_date' => $plantingDate,
                    'expected_harvest_date' => $expectedHarvestDate,
                    'actual_harvest_date' => $actualHarvestDate,
                    'seed_quantity' => $seedQuantity,
                    'seed_unit' => $seedUnit,
                    'seed_variety' => $seedVariety,
                    'planting_method' => $plantingMethod,
                    'spacing' => $spacing,
                    'spacing_unit' => $spacingUnit,
                    'notes' => rand(0, 1) ? 'Good soil conditions, adequate moisture' : null,
                    'planted_by' => $plantedBy ? $plantedBy->id : null,
                    'created_at' => $plantingDate,
                    'updated_at' => $plantingDate,
                ];
            }
        }

        // Insert in batches
        foreach (array_chunk($plantings, 50) as $chunk) {
            CropPlanting::insert($chunk);
        }

        $this->command->info('Created ' . count($plantings) . ' crop plantings for ' . $crops->count() . ' crops.');
    }
}

