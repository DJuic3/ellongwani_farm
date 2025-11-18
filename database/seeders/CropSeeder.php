<?php

namespace Database\Seeders;

use App\Models\Crop;
use App\Models\Farm;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class CropSeeder extends Seeder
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

        // Clear existing crops for this farm
        Crop::where('farm_id', $farm->id)->delete();

        $crops = [];

        // Crop types with varieties
        $cropData = [
            // Grains
            ['name' => 'Maize', 'varieties' => ['White Maize', 'Yellow Maize', 'Hybrid Maize'], 'locations' => ['North Field', 'South Field', 'East Field']],
            ['name' => 'Wheat', 'varieties' => ['Winter Wheat', 'Spring Wheat'], 'locations' => ['West Field', 'Central Field']],
            ['name' => 'Sorghum', 'varieties' => ['Red Sorghum', 'White Sorghum'], 'locations' => ['Field A', 'Field B']],
            ['name' => 'Barley', 'varieties' => ['Two-row Barley', 'Six-row Barley'], 'locations' => ['Field C']],
            
            // Legumes
            ['name' => 'Beans', 'varieties' => ['Navy Beans', 'Kidney Beans', 'Black Beans'], 'locations' => ['Legume Field 1', 'Legume Field 2']],
            ['name' => 'Soybeans', 'varieties' => ['Roundup Ready', 'Non-GMO'], 'locations' => ['Soybean Field']],
            ['name' => 'Groundnuts', 'varieties' => ['Virginia', 'Spanish'], 'locations' => ['Groundnut Field']],
            ['name' => 'Peas', 'varieties' => ['Green Peas', 'Split Peas'], 'locations' => ['Pea Field']],
            
            // Vegetables
            ['name' => 'Tomatoes', 'varieties' => ['Roma', 'Cherry', 'Beefsteak'], 'locations' => ['Greenhouse 1', 'Greenhouse 2', 'Open Field']],
            ['name' => 'Cabbage', 'varieties' => ['Green Cabbage', 'Red Cabbage'], 'locations' => ['Vegetable Field 1']],
            ['name' => 'Onions', 'varieties' => ['Yellow Onions', 'Red Onions'], 'locations' => ['Vegetable Field 2']],
            ['name' => 'Carrots', 'varieties' => ['Orange Carrots', 'Purple Carrots'], 'locations' => ['Vegetable Field 3']],
            ['name' => 'Potatoes', 'varieties' => ['Russet', 'Red Potatoes', 'Sweet Potatoes'], 'locations' => ['Potato Field 1', 'Potato Field 2']],
            
            // Cash Crops
            ['name' => 'Cotton', 'varieties' => ['Upland Cotton', 'Pima Cotton'], 'locations' => ['Cotton Field A', 'Cotton Field B']],
            ['name' => 'Tobacco', 'varieties' => ['Burley', 'Flue-cured'], 'locations' => ['Tobacco Field']],
            ['name' => 'Sunflower', 'varieties' => ['Oil Sunflower', 'Confection Sunflower'], 'locations' => ['Sunflower Field']],
            
            // Fruits
            ['name' => 'Citrus', 'varieties' => ['Oranges', 'Lemons', 'Grapefruit'], 'locations' => ['Orchard 1', 'Orchard 2']],
            ['name' => 'Mangoes', 'varieties' => ['Kent', 'Keitt', 'Tommy Atkins'], 'locations' => ['Mango Orchard']],
            ['name' => 'Avocados', 'varieties' => ['Hass', 'Fuerte'], 'locations' => ['Avocado Orchard']],
        ];

        $statuses = ['planned', 'planted', 'growing', 'harvested', 'removed'];
        $areaUnits = ['hectares', 'acres'];

        foreach ($cropData as $cropInfo) {
            $numCrops = rand(2, 4); // 2-4 crops per crop type
            
            for ($i = 0; $i < $numCrops; $i++) {
                $variety = $cropInfo['varieties'][array_rand($cropInfo['varieties'])];
                $location = $cropInfo['locations'][array_rand($cropInfo['locations'])];
                $status = $statuses[array_rand($statuses)];
                $area = rand(500, 5000) / 100; // 5-50 hectares
                $areaUnit = $areaUnits[array_rand($areaUnits)];
                
                // Generate coordinates (example: Zimbabwe coordinates)
                $coordinates = [
                    'lat' => -17.8 + (rand(-100, 100) / 1000), // Around Harare
                    'lng' => 31.0 + (rand(-100, 100) / 1000),
                ];
                
                $crops[] = [
                    'farm_id' => $farm->id,
                    'name' => $cropInfo['name'],
                    'variety' => $variety,
                    'location' => $location,
                    'area' => $area,
                    'area_unit' => $areaUnit,
                    'status' => $status,
                    'notes' => rand(0, 1) ? 'Healthy crop, good growing conditions' : null,
                    'coordinates' => json_encode($coordinates),
                    'created_at' => Carbon::now()->subMonths(rand(0, 12)),
                    'updated_at' => Carbon::now()->subMonths(rand(0, 12)),
                ];
            }
        }

        // Insert in batches
        foreach (array_chunk($crops, 50) as $chunk) {
            Crop::insert($chunk);
        }

        $this->command->info('Created ' . count($crops) . ' crops for farm: ' . $farm->name);
    }
}

