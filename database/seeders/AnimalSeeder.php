<?php

namespace Database\Seeders;

use App\Models\Animal;
use App\Models\Farm;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class AnimalSeeder extends Seeder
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

        // Clear existing animals for this farm
        Animal::where('farm_id', $farm->id)->delete();

        $animals = [];

        // Cattle (30 animals)
        $cattleBreeds = ['Angus', 'Hereford', 'Brahman', 'Simmental', 'Charolais', 'Limousin', 'Holstein', 'Jersey'];
        $cattleNames = ['Boss', 'Duke', 'Princess', 'King', 'Queen', 'Thunder', 'Storm', 'Shadow', 'Misty', 'Sunny'];
        
        for ($i = 1; $i <= 30; $i++) {
            $gender = ['male', 'female', 'castrated'][array_rand(['male', 'female', 'castrated'])];
            $breed = $cattleBreeds[array_rand($cattleBreeds)];
            $name = $cattleNames[array_rand($cattleNames)] . ' ' . $i;
            $dateOfBirth = Carbon::now()->subYears(rand(1, 8))->subDays(rand(0, 365));
            $dateAcquired = $dateOfBirth->copy()->addDays(rand(0, 30));
            $status = ['active', 'active', 'active', 'active', 'sold'][array_rand(['active', 'active', 'active', 'active', 'sold'])];
            
            $animals[] = [
                'farm_id' => $farm->id,
                'name' => $name,
                'type' => 'cattle',
                'breed' => $breed,
                'gender' => $gender,
                'date_of_birth' => $dateOfBirth,
                'date_acquired' => $dateAcquired,
                'location' => ['North Pasture', 'South Pasture', 'East Field', 'West Field', 'Central Barn'][array_rand(['North Pasture', 'South Pasture', 'East Field', 'West Field', 'Central Barn'])],
                'status' => $status,
                'notes' => rand(0, 1) ? 'Healthy animal, good temperament' : null,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        // Poultry (50 animals - chickens)
        $poultryBreeds = ['Rhode Island Red', 'Leghorn', 'Plymouth Rock', 'Sussex', 'Orpington', 'Brahma'];
        $poultryNames = ['Clucky', 'Feathers', 'Pecky', 'Fluffy', 'Chirpy'];
        
        for ($i = 1; $i <= 50; $i++) {
            $gender = ['male', 'female'][array_rand(['male', 'female'])];
            $breed = $poultryBreeds[array_rand($poultryBreeds)];
            $name = $poultryNames[array_rand($poultryNames)] . ' ' . $i;
            $dateOfBirth = Carbon::now()->subMonths(rand(3, 24));
            $dateAcquired = $dateOfBirth->copy()->addDays(rand(0, 7));
            $status = ['active', 'active', 'active', 'active', 'active', 'deceased'][array_rand(['active', 'active', 'active', 'active', 'active', 'deceased'])];
            
            $animals[] = [
                'farm_id' => $farm->id,
                'name' => $name,
                'type' => 'poultry',
                'breed' => $breed,
                'gender' => $gender,
                'date_of_birth' => $dateOfBirth,
                'date_acquired' => $dateAcquired,
                'location' => ['Chicken Coop A', 'Chicken Coop B', 'Free Range Area'][array_rand(['Chicken Coop A', 'Chicken Coop B', 'Free Range Area'])],
                'status' => $status,
                'notes' => rand(0, 1) ? 'Good layer' : null,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        // Goats (25 animals)
        $goatBreeds = ['Boer', 'Nubian', 'Alpine', 'Saanen', 'Toggenburg', 'Angora'];
        $goatNames = ['Billy', 'Nanny', 'Bleater', 'Hopper', 'Grazie'];
        
        for ($i = 1; $i <= 25; $i++) {
            $gender = ['male', 'female', 'castrated'][array_rand(['male', 'female', 'castrated'])];
            $breed = $goatBreeds[array_rand($goatBreeds)];
            $name = $goatNames[array_rand($goatNames)] . ' ' . $i;
            $dateOfBirth = Carbon::now()->subYears(rand(1, 6))->subDays(rand(0, 365));
            $dateAcquired = $dateOfBirth->copy()->addDays(rand(0, 30));
            $status = ['active', 'active', 'active', 'active', 'sold'][array_rand(['active', 'active', 'active', 'active', 'sold'])];
            
            $animals[] = [
                'farm_id' => $farm->id,
                'name' => $name,
                'type' => 'goat',
                'breed' => $breed,
                'gender' => $gender,
                'date_of_birth' => $dateOfBirth,
                'date_acquired' => $dateAcquired,
                'location' => ['Goat Pen 1', 'Goat Pen 2', 'Pasture C'][array_rand(['Goat Pen 1', 'Goat Pen 2', 'Pasture C'])],
                'status' => $status,
                'notes' => rand(0, 1) ? 'Active and healthy' : null,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        // Pigs (20 animals)
        $pigBreeds = ['Large White', 'Landrace', 'Duroc', 'Hampshire', 'Berkshire', 'Yorkshire'];
        $pigNames = ['Porky', 'Oinky', 'Snouty', 'Piglet', 'Hammy'];
        
        for ($i = 1; $i <= 20; $i++) {
            $gender = ['male', 'female', 'castrated'][array_rand(['male', 'female', 'castrated'])];
            $breed = $pigBreeds[array_rand($pigBreeds)];
            $name = $pigNames[array_rand($pigNames)] . ' ' . $i;
            $dateOfBirth = Carbon::now()->subMonths(rand(6, 36));
            $dateAcquired = $dateOfBirth->copy()->addDays(rand(0, 14));
            $status = ['active', 'active', 'active', 'active', 'active', 'sold'][array_rand(['active', 'active', 'active', 'active', 'active', 'sold'])];
            
            $animals[] = [
                'farm_id' => $farm->id,
                'name' => $name,
                'type' => 'pig',
                'breed' => $breed,
                'gender' => $gender,
                'date_of_birth' => $dateOfBirth,
                'date_acquired' => $dateAcquired,
                'location' => ['Pig Pen A', 'Pig Pen B', 'Pig Pen C'][array_rand(['Pig Pen A', 'Pig Pen B', 'Pig Pen C'])],
                'status' => $status,
                'notes' => rand(0, 1) ? 'Growing well' : null,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        // Sheep (15 animals)
        $sheepBreeds = ['Merino', 'Dorper', 'Suffolk', 'Hampshire', 'Dorset', 'Romney'];
        $sheepNames = ['Wooly', 'Baa', 'Fleece', 'Lamby', 'Sheepy'];
        
        for ($i = 1; $i <= 15; $i++) {
            $gender = ['male', 'female', 'castrated'][array_rand(['male', 'female', 'castrated'])];
            $breed = $sheepBreeds[array_rand($sheepBreeds)];
            $name = $sheepNames[array_rand($sheepNames)] . ' ' . $i;
            $dateOfBirth = Carbon::now()->subYears(rand(1, 5))->subDays(rand(0, 365));
            $dateAcquired = $dateOfBirth->copy()->addDays(rand(0, 30));
            $status = ['active', 'active', 'active', 'active', 'sold'][array_rand(['active', 'active', 'active', 'active', 'sold'])];
            
            $animals[] = [
                'farm_id' => $farm->id,
                'name' => $name,
                'type' => 'sheep',
                'breed' => $breed,
                'gender' => $gender,
                'date_of_birth' => $dateOfBirth,
                'date_acquired' => $dateAcquired,
                'location' => ['Sheep Pasture', 'Sheep Pen'][array_rand(['Sheep Pasture', 'Sheep Pen'])],
                'status' => $status,
                'notes' => rand(0, 1) ? 'Good wool quality' : null,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        // Insert animals one by one to trigger auto-generation of animal_id
        // Group by type to ensure proper numbering
        $animalsByType = collect($animals)->groupBy('type');
        
        foreach ($animalsByType as $type => $typeAnimals) {
            foreach ($typeAnimals as $animalData) {
                // Remove animal_id from data as it will be auto-generated
                unset($animalData['animal_id']);
                Animal::create($animalData);
            }
        }

        $this->command->info('Created ' . count($animals) . ' animals for farm: ' . $farm->name);
    }
}

