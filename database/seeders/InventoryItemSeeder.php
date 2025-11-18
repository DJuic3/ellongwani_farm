<?php

namespace Database\Seeders;

use App\Models\InventoryItem;
use App\Models\Farm;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class InventoryItemSeeder extends Seeder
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
        $items = $this->getInventoryItems();
        $itemNames = collect($items)->pluck('name')->unique();
        $usedSkus = [];
        $usedBarcodes = [];
        $counter = 1;

        // Clean up existing duplicates for seeded items (keep the earliest entry)
        InventoryItem::where('farm_id', $farm->id)
            ->whereIn('name', $itemNames)
            ->orderBy('id')
            ->get()
            ->groupBy('name')
            ->each(function ($group) {
                $group->shift(); // keep the first record
                foreach ($group as $duplicate) {
                    $duplicate->delete();
                }
            });

        foreach ($items as $itemData) {
            $existingItem = InventoryItem::where('farm_id', $farm->id)
                ->where('name', $itemData['name'])
                ->first();

            // Generate unique SKU if not provided
            if (!isset($itemData['sku'])) {
                if ($existingItem && $existingItem->sku) {
                    $itemData['sku'] = $existingItem->sku;
                } else {
                    do {
                        $prefix = strtoupper(substr(preg_replace('/[^a-zA-Z0-9]/', '', $itemData['name']), 0, 3));
                        $itemData['sku'] = 'SKU-' . $prefix . '-' . str_pad($counter, 4, '0', STR_PAD_LEFT);
                        $counter++;
                    } while (
                        in_array($itemData['sku'], $usedSkus) ||
                        InventoryItem::where('sku', $itemData['sku'])->exists()
                    );
                }
            }

            if (!in_array($itemData['sku'], $usedSkus)) {
                $usedSkus[] = $itemData['sku'];
            }

            // Generate unique barcode if not provided
            if (!isset($itemData['barcode'])) {
                if ($existingItem && $existingItem->barcode) {
                    $itemData['barcode'] = $existingItem->barcode;
                } else {
                    do {
                        $itemData['barcode'] = '8' . str_pad($counter, 12, '0', STR_PAD_LEFT);
                    } while (
                        in_array($itemData['barcode'], $usedBarcodes) ||
                        InventoryItem::where('barcode', $itemData['barcode'])->exists()
                    );
                }
            }

            if (!in_array($itemData['barcode'], $usedBarcodes)) {
                $usedBarcodes[] = $itemData['barcode'];
            }

            // Set random quantity
            $itemData['quantity'] = $itemData['quantity'] ?? rand(50, 1000);
            $itemData['minimum_stock_level'] = $itemData['minimum_stock_level'] ?? ($itemData['quantity'] * 0.2);

            // Set prices if not provided
            if (!isset($itemData['retail_price'])) {
                $basePrice = $itemData['unit_cost'] ?? rand(5, 500);
                $itemData['retail_price'] = $basePrice * 1.3;
                $itemData['wholesale_price'] = $basePrice * 1.15;
                $itemData['bulk_price'] = $basePrice * 1.05;
                $itemData['staff_price'] = $basePrice * 0.9;
                $itemData['promotional_price'] = rand(0, 1) ? $basePrice * 0.85 : null;
            }

            // Set random supplier
            $suppliers = ['AgriSupply Co.', 'Farm Depot', 'Agricultural Solutions', 'Rural Supplies', 'Farm & Garden', 'Crop Care Ltd.', 'Livestock Supplies Inc.'];
            $itemData['supplier'] = $itemData['supplier'] ?? $suppliers[array_rand($suppliers)];

            // Set storage location
            $locations = ['Warehouse A', 'Warehouse B', 'Storage Shed 1', 'Storage Shed 2', 'Cold Storage', 'Tool Shed', 'Main Barn'];
            $itemData['storage_location'] = $itemData['storage_location'] ?? $locations[array_rand($locations)];

            // Set expiry date for perishable items (30-365 days from now)
            if (in_array($itemData['category'], ['feed', 'fertilizer', 'pesticide']) && rand(0, 1)) {
                $itemData['expiry_date'] = now()->addDays(rand(30, 365))->format('Y-m-d');
            }

            InventoryItem::updateOrCreate(
                [
                    'farm_id' => $farm->id,
                    'name' => $itemData['name'],
                ],
                array_merge($itemData, [
                    'farm_id' => $farm->id,
                    'is_sellable' => true,
                    'currency' => 'USD',
                ])
            );
        }

        $this->command->info('Created ' . count($items) . ' inventory items.');
    }

    private function getInventoryItems(): array
    {
        return [
            // Feed Items (30 items)
            ['name' => 'Cattle Feed Premium', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 25.00, 'quantity' => 500],
            ['name' => 'Cattle Feed Standard', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 18.00, 'quantity' => 800],
            ['name' => 'Poultry Starter Feed', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 22.00, 'quantity' => 600],
            ['name' => 'Poultry Grower Feed', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 20.00, 'quantity' => 700],
            ['name' => 'Poultry Layer Feed', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 21.00, 'quantity' => 650],
            ['name' => 'Goat Feed Pellets', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 19.00, 'quantity' => 450],
            ['name' => 'Pig Starter Feed', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 24.00, 'quantity' => 550],
            ['name' => 'Pig Grower Feed', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 22.00, 'quantity' => 600],
            ['name' => 'Sheep Feed Concentrate', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 17.00, 'quantity' => 500],
            ['name' => 'Calf Milk Replacer', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 35.00, 'quantity' => 200],
            ['name' => 'Horse Feed Mix', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 28.00, 'quantity' => 300],
            ['name' => 'Rabbit Feed Pellets', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 15.00, 'quantity' => 400],
            ['name' => 'Duck Feed Complete', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 20.00, 'quantity' => 350],
            ['name' => 'Fish Feed Pellets', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 30.00, 'quantity' => 250],
            ['name' => 'Cattle Mineral Supplement', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 45.00, 'quantity' => 150],
            ['name' => 'Poultry Vitamin Premix', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 50.00, 'quantity' => 100],
            ['name' => 'Cattle Salt Lick', 'category' => 'feed', 'unit' => 'piece', 'unit_cost' => 8.00, 'quantity' => 200],
            ['name' => 'Hay Bale Premium', 'category' => 'feed', 'unit' => 'bale', 'unit_cost' => 12.00, 'quantity' => 500],
            ['name' => 'Hay Bale Standard', 'category' => 'feed', 'unit' => 'bale', 'unit_cost' => 9.00, 'quantity' => 800],
            ['name' => 'Silage Bag', 'category' => 'feed', 'unit' => 'bag', 'unit_cost' => 15.00, 'quantity' => 300],
            ['name' => 'Corn Silage', 'category' => 'feed', 'unit' => 'ton', 'unit_cost' => 180.00, 'quantity' => 50],
            ['name' => 'Soybean Meal', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 32.00, 'quantity' => 400],
            ['name' => 'Sunflower Cake', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 28.00, 'quantity' => 350],
            ['name' => 'Cottonseed Meal', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 26.00, 'quantity' => 300],
            ['name' => 'Wheat Bran', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 14.00, 'quantity' => 600],
            ['name' => 'Rice Bran', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 12.00, 'quantity' => 500],
            ['name' => 'Molasses', 'category' => 'feed', 'unit' => 'liter', 'unit_cost' => 3.50, 'quantity' => 1000],
            ['name' => 'Bone Meal', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 18.00, 'quantity' => 200],
            ['name' => 'Fish Meal', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 40.00, 'quantity' => 150],
            ['name' => 'Alfalfa Pellets', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 16.00, 'quantity' => 400],
            ['name' => 'Cattle Feed Additive', 'category' => 'feed', 'unit' => 'kg', 'unit_cost' => 55.00, 'quantity' => 100],

            // Fertilizers (20 items)
            ['name' => 'NPK 15-15-15 Fertilizer', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 12.00, 'quantity' => 2000],
            ['name' => 'NPK 20-10-10 Fertilizer', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 13.00, 'quantity' => 1800],
            ['name' => 'Urea 46% Nitrogen', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 8.50, 'quantity' => 2500],
            ['name' => 'DAP (Diammonium Phosphate)', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 11.00, 'quantity' => 2000],
            ['name' => 'Potassium Chloride', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 9.00, 'quantity' => 1800],
            ['name' => 'Compost Organic', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 4.00, 'quantity' => 3000],
            ['name' => 'Manure Organic', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 2.50, 'quantity' => 5000],
            ['name' => 'Lime Agricultural', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 3.00, 'quantity' => 4000],
            ['name' => 'Gypsum Powder', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 5.00, 'quantity' => 1500],
            ['name' => 'Bone Meal Fertilizer', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 7.00, 'quantity' => 1000],
            ['name' => 'Blood Meal', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 10.00, 'quantity' => 800],
            ['name' => 'Fish Emulsion', 'category' => 'fertilizer', 'unit' => 'liter', 'unit_cost' => 15.00, 'quantity' => 500],
            ['name' => 'Seaweed Extract', 'category' => 'fertilizer', 'unit' => 'liter', 'unit_cost' => 18.00, 'quantity' => 400],
            ['name' => 'Vermicompost', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 6.00, 'quantity' => 1200],
            ['name' => 'Biofertilizer Liquid', 'category' => 'fertilizer', 'unit' => 'liter', 'unit_cost' => 20.00, 'quantity' => 300],
            ['name' => 'Micronutrient Mix', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 25.00, 'quantity' => 600],
            ['name' => 'Foliar Fertilizer', 'category' => 'fertilizer', 'unit' => 'liter', 'unit_cost' => 22.00, 'quantity' => 350],
            ['name' => 'Slow Release Fertilizer', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 16.00, 'quantity' => 900],
            ['name' => 'Phosphate Rock', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 6.50, 'quantity' => 2000],
            ['name' => 'Potash Fertilizer', 'category' => 'fertilizer', 'unit' => 'kg', 'unit_cost' => 10.50, 'quantity' => 1500],

            // Seeds (20 items)
            ['name' => 'Maize Seed Hybrid', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 15.00, 'quantity' => 500],
            ['name' => 'Wheat Seed Premium', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 12.00, 'quantity' => 600],
            ['name' => 'Rice Seed Variety', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 8.00, 'quantity' => 800],
            ['name' => 'Soybean Seed', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 18.00, 'quantity' => 400],
            ['name' => 'Sunflower Seed', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 20.00, 'quantity' => 350],
            ['name' => 'Tomato Seed', 'category' => 'seed', 'unit' => 'pack', 'unit_cost' => 5.00, 'quantity' => 1000],
            ['name' => 'Cabbage Seed', 'category' => 'seed', 'unit' => 'pack', 'unit_cost' => 4.00, 'quantity' => 1200],
            ['name' => 'Carrot Seed', 'category' => 'seed', 'unit' => 'pack', 'unit_cost' => 3.50, 'quantity' => 1500],
            ['name' => 'Onion Seed', 'category' => 'seed', 'unit' => 'pack', 'unit_cost' => 4.50, 'quantity' => 1100],
            ['name' => 'Pepper Seed', 'category' => 'seed', 'unit' => 'pack', 'unit_cost' => 6.00, 'quantity' => 900],
            ['name' => 'Lettuce Seed', 'category' => 'seed', 'unit' => 'pack', 'unit_cost' => 3.00, 'quantity' => 2000],
            ['name' => 'Beans Seed', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 10.00, 'quantity' => 500],
            ['name' => 'Peas Seed', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 11.00, 'quantity' => 450],
            ['name' => 'Potato Seed', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 7.00, 'quantity' => 600],
            ['name' => 'Cotton Seed', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 14.00, 'quantity' => 400],
            ['name' => 'Sorghum Seed', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 9.00, 'quantity' => 550],
            ['name' => 'Barley Seed', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 11.00, 'quantity' => 500],
            ['name' => 'Oats Seed', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 10.00, 'quantity' => 480],
            ['name' => 'Groundnut Seed', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 16.00, 'quantity' => 350],
            ['name' => 'Sesame Seed', 'category' => 'seed', 'unit' => 'kg', 'unit_cost' => 22.00, 'quantity' => 300],

            // Pesticides (15 items)
            ['name' => 'Herbicide Glyphosate', 'category' => 'pesticide', 'unit' => 'liter', 'unit_cost' => 25.00, 'quantity' => 200],
            ['name' => 'Insecticide Pyrethroid', 'category' => 'pesticide', 'unit' => 'liter', 'unit_cost' => 30.00, 'quantity' => 150],
            ['name' => 'Fungicide Copper', 'category' => 'pesticide', 'unit' => 'kg', 'unit_cost' => 18.00, 'quantity' => 300],
            ['name' => 'Rodenticide Bait', 'category' => 'pesticide', 'unit' => 'kg', 'unit_cost' => 12.00, 'quantity' => 200],
            ['name' => 'Neem Oil', 'category' => 'pesticide', 'unit' => 'liter', 'unit_cost' => 20.00, 'quantity' => 250],
            ['name' => 'Biological Control Agent', 'category' => 'pesticide', 'unit' => 'pack', 'unit_cost' => 35.00, 'quantity' => 100],
            ['name' => 'Weed Killer Concentrate', 'category' => 'pesticide', 'unit' => 'liter', 'unit_cost' => 28.00, 'quantity' => 180],
            ['name' => 'Aphid Control Spray', 'category' => 'pesticide', 'unit' => 'liter', 'unit_cost' => 22.00, 'quantity' => 200],
            ['name' => 'Mite Control Solution', 'category' => 'pesticide', 'unit' => 'liter', 'unit_cost' => 26.00, 'quantity' => 150],
            ['name' => 'Antifungal Spray', 'category' => 'pesticide', 'unit' => 'liter', 'unit_cost' => 24.00, 'quantity' => 170],
            ['name' => 'Organic Pesticide', 'category' => 'pesticide', 'unit' => 'liter', 'unit_cost' => 32.00, 'quantity' => 120],
            ['name' => 'Pest Repellent', 'category' => 'pesticide', 'unit' => 'liter', 'unit_cost' => 15.00, 'quantity' => 300],
            ['name' => 'Soil Fumigant', 'category' => 'pesticide', 'unit' => 'liter', 'unit_cost' => 40.00, 'quantity' => 80],
            ['name' => 'Seed Treatment Chemical', 'category' => 'pesticide', 'unit' => 'liter', 'unit_cost' => 45.00, 'quantity' => 100],
            ['name' => 'Post-Harvest Treatment', 'category' => 'pesticide', 'unit' => 'liter', 'unit_cost' => 38.00, 'quantity' => 90],

            // Equipment & Supplies (20 items)
            ['name' => 'Shovel Heavy Duty', 'category' => 'equipment', 'unit' => 'piece', 'unit_cost' => 25.00, 'quantity' => 50],
            ['name' => 'Hoe Garden Tool', 'category' => 'equipment', 'unit' => 'piece', 'unit_cost' => 15.00, 'quantity' => 80],
            ['name' => 'Rake Steel', 'category' => 'equipment', 'unit' => 'piece', 'unit_cost' => 18.00, 'quantity' => 60],
            ['name' => 'Wheelbarrow', 'category' => 'equipment', 'unit' => 'piece', 'unit_cost' => 85.00, 'quantity' => 30],
            ['name' => 'Garden Fork', 'category' => 'equipment', 'unit' => 'piece', 'unit_cost' => 22.00, 'quantity' => 70],
            ['name' => 'Pruning Shears', 'category' => 'equipment', 'unit' => 'piece', 'unit_cost' => 12.00, 'quantity' => 100],
            ['name' => 'Watering Can', 'category' => 'equipment', 'unit' => 'piece', 'unit_cost' => 20.00, 'quantity' => 90],
            ['name' => 'Garden Hose 50ft', 'category' => 'equipment', 'unit' => 'piece', 'unit_cost' => 45.00, 'quantity' => 40],
            ['name' => 'Sprayer Handheld', 'category' => 'equipment', 'unit' => 'piece', 'unit_cost' => 35.00, 'quantity' => 50],
            ['name' => 'Sprayer Backpack', 'category' => 'equipment', 'unit' => 'piece', 'unit_cost' => 120.00, 'quantity' => 20],
            ['name' => 'Trowel Set', 'category' => 'equipment', 'unit' => 'set', 'unit_cost' => 28.00, 'quantity' => 60],
            ['name' => 'Garden Gloves', 'category' => 'supplies', 'unit' => 'pair', 'unit_cost' => 8.00, 'quantity' => 200],
            ['name' => 'Safety Boots', 'category' => 'supplies', 'unit' => 'pair', 'unit_cost' => 55.00, 'quantity' => 50],
            ['name' => 'Work Gloves Leather', 'category' => 'supplies', 'unit' => 'pair', 'unit_cost' => 15.00, 'quantity' => 150],
            ['name' => 'Twine Rope', 'category' => 'supplies', 'unit' => 'roll', 'unit_cost' => 5.00, 'quantity' => 300],
            ['name' => 'Plant Stakes', 'category' => 'supplies', 'unit' => 'piece', 'unit_cost' => 2.00, 'quantity' => 1000],
            ['name' => 'Plant Ties', 'category' => 'supplies', 'unit' => 'pack', 'unit_cost' => 3.50, 'quantity' => 500],
            ['name' => 'Garden Netting', 'category' => 'supplies', 'unit' => 'meter', 'unit_cost' => 4.00, 'quantity' => 400],
            ['name' => 'Mulch Film', 'category' => 'supplies', 'unit' => 'roll', 'unit_cost' => 65.00, 'quantity' => 25],
            ['name' => 'Seedling Trays', 'category' => 'supplies', 'unit' => 'tray', 'unit_cost' => 3.00, 'quantity' => 600],

            // Veterinary Supplies (10 items)
            ['name' => 'Antibiotic Injection', 'category' => 'supplies', 'unit' => 'vial', 'unit_cost' => 45.00, 'quantity' => 100],
            ['name' => 'Vaccine Cattle', 'category' => 'supplies', 'unit' => 'dose', 'unit_cost' => 12.00, 'quantity' => 500],
            ['name' => 'Vaccine Poultry', 'category' => 'supplies', 'unit' => 'dose', 'unit_cost' => 8.00, 'quantity' => 1000],
            ['name' => 'Dewormer Cattle', 'category' => 'supplies', 'unit' => 'dose', 'unit_cost' => 15.00, 'quantity' => 400],
            ['name' => 'Dewormer Poultry', 'category' => 'supplies', 'unit' => 'dose', 'unit_cost' => 5.00, 'quantity' => 800],
            ['name' => 'Vitamin Injection', 'category' => 'supplies', 'unit' => 'vial', 'unit_cost' => 25.00, 'quantity' => 200],
            ['name' => 'Antiseptic Solution', 'category' => 'supplies', 'unit' => 'liter', 'unit_cost' => 18.00, 'quantity' => 150],
            ['name' => 'Wound Dressing', 'category' => 'supplies', 'unit' => 'pack', 'unit_cost' => 12.00, 'quantity' => 300],
            ['name' => 'Syringe Disposable', 'category' => 'supplies', 'unit' => 'piece', 'unit_cost' => 0.50, 'quantity' => 2000],
            ['name' => 'Needle Veterinary', 'category' => 'supplies', 'unit' => 'piece', 'unit_cost' => 0.30, 'quantity' => 3000],

            // Other Supplies (5 items)
            ['name' => 'Feed Bucket', 'category' => 'supplies', 'unit' => 'piece', 'unit_cost' => 8.00, 'quantity' => 200],
            ['name' => 'Water Trough', 'category' => 'supplies', 'unit' => 'piece', 'unit_cost' => 75.00, 'quantity' => 30],
            ['name' => 'Feed Scoop', 'category' => 'supplies', 'unit' => 'piece', 'unit_cost' => 6.00, 'quantity' => 150],
            ['name' => 'Livestock Tag', 'category' => 'supplies', 'unit' => 'piece', 'unit_cost' => 2.50, 'quantity' => 1000],
            ['name' => 'Ear Tag Applicator', 'category' => 'supplies', 'unit' => 'piece', 'unit_cost' => 35.00, 'quantity' => 20],
        ];
    }
}
