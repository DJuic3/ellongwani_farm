<?php

namespace Database\Seeders;

use App\Models\Crop;
use App\Models\Farm;
use App\Models\PestDiseaseRecord;
use App\Models\User;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class PestDiseaseRecordSeeder extends Seeder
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

        // Clear existing pest/disease records for this farm
        PestDiseaseRecord::where('farm_id', $farm->id)->delete();

        $records = [];
        
        // Common pests and diseases by crop type
        $pestDiseaseData = [
            'Maize' => [
                'pest' => ['Fall Armyworm', 'Stem Borer', 'Aphids', 'Corn Earworm'],
                'disease' => ['Maize Streak Virus', 'Grey Leaf Spot', 'Northern Corn Leaf Blight'],
                'weed' => ['Striga', 'Wild Oats', 'Pigweed'],
            ],
            'Wheat' => [
                'pest' => ['Aphids', 'Wheat Stem Sawfly', 'Hessian Fly'],
                'disease' => ['Rust', 'Fusarium Head Blight', 'Powdery Mildew'],
                'weed' => ['Wild Oats', 'Cheatgrass', 'Foxtail'],
            ],
            'Tomatoes' => [
                'pest' => ['Tomato Hornworm', 'Aphids', 'Whiteflies', 'Spider Mites'],
                'disease' => ['Early Blight', 'Late Blight', 'Bacterial Spot'],
                'weed' => ['Pigweed', 'Lambsquarters', 'Nutsedge'],
            ],
            'Cotton' => [
                'pest' => ['Bollworm', 'Aphids', 'Thrips'],
                'disease' => ['Cotton Leaf Curl Virus', 'Bacterial Blight'],
                'weed' => ['Pigweed', 'Cocklebur'],
            ],
        ];

        $types = ['pest', 'disease', 'weed'];
        $severities = ['low', 'medium', 'high', 'critical'];
        $statuses = ['detected', 'treated', 'resolved', 'ongoing'];
        $areaUnits = ['hectares', 'acres'];
        $pesticides = [
            'Glyphosate',
            'Pyrethroid Insecticide',
            'Neem Oil',
            'Copper Fungicide',
            'Biological Control Agent',
            'Herbicide',
        ];
        $pesticideUnits = ['liters', 'kg', 'gallons'];

        foreach ($crops as $crop) {
            // Create 1-4 pest/disease records per crop
            $numRecords = rand(1, 4);
            
            for ($i = 0; $i < $numRecords; $i++) {
                $type = $types[array_rand($types)];
                
                // Get pest/disease name based on crop type
                $cropPestData = $pestDiseaseData[$crop->name] ?? [
                    'pest' => ['Aphids', 'Caterpillars', 'Beetles'],
                    'disease' => ['Fungal Disease', 'Bacterial Infection', 'Virus'],
                    'weed' => ['Common Weeds', 'Grass Weeds'],
                ];
                
                $name = $cropPestData[$type][array_rand($cropPestData[$type])];
                
                $recordDate = Carbon::now()->subMonths(rand(0, 12))->subDays(rand(0, 30));
                $severity = $severities[array_rand($severities)];
                $affectedArea = rand(10, 500) / 10; // 1-50 hectares
                $areaUnit = $areaUnits[array_rand($areaUnits)];
                
                $symptoms = [
                    'pest' => 'Visible damage to leaves and stems, holes in foliage',
                    'disease' => 'Discolored leaves, wilting, stunted growth',
                    'weed' => 'Unwanted plant growth competing with crops',
                ][$type] ?? 'General symptoms observed';
                
                // Treatment details
                $hasTreatment = rand(0, 1);
                $treatment = $hasTreatment ? 'Applied treatment protocol, monitoring progress' : null;
                $pesticideUsed = $hasTreatment ? $pesticides[array_rand($pesticides)] : null;
                $pesticideQuantity = $hasTreatment ? rand(10, 200) / 10 : null;
                $pesticideUnit = $hasTreatment ? $pesticideUnits[array_rand($pesticideUnits)] : 'liters'; // Default to 'liters' even if no pesticide
                $treatmentDate = $hasTreatment ? $recordDate->copy()->addDays(rand(1, 7)) : null;
                
                $status = $hasTreatment 
                    ? ['treated', 'resolved', 'ongoing'][array_rand(['treated', 'resolved', 'ongoing'])]
                    : 'detected';
                
                $records[] = [
                    'farm_id' => $farm->id,
                    'crop_id' => $crop->id,
                    'location' => $crop->location,
                    'record_date' => $recordDate,
                    'type' => $type,
                    'name' => $name,
                    'severity' => $severity,
                    'affected_area' => $affectedArea,
                    'area_unit' => $areaUnit,
                    'symptoms' => $symptoms,
                    'treatment' => $treatment,
                    'pesticide_used' => $pesticideUsed,
                    'pesticide_quantity' => $pesticideQuantity,
                    'pesticide_unit' => $pesticideUnit,
                    'treatment_date' => $treatmentDate,
                    'status' => $status,
                    'notes' => rand(0, 1) ? 'Monitoring closely, treatment showing results' : null,
                    'images' => null, // Can be added later if needed
                    'recorded_by' => $recordedBy ? $recordedBy->id : null,
                    'created_at' => $recordDate,
                    'updated_at' => $recordDate,
                ];
            }
        }

        // Insert in batches
        foreach (array_chunk($records, 50) as $chunk) {
            PestDiseaseRecord::insert($chunk);
        }

        $this->command->info('Created ' . count($records) . ' pest/disease records for ' . $crops->count() . ' crops.');
    }
}

