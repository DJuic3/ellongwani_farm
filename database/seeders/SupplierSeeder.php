<?php

namespace Database\Seeders;

use App\Models\Farm;
use App\Models\Supplier;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class SupplierSeeder extends Seeder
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

        // Clear existing suppliers for this farm
        Supplier::where('farm_id', $farm->id)->delete();

        $suppliers = [];

        // Supplier data with realistic farm-related suppliers
        $supplierData = [
            // Feed Suppliers
            ['name' => 'Premium Feed Co.', 'contact' => 'John Moyo', 'email' => 'john@premiumfeed.co.zw', 'phone' => '+263 77 123 4567', 'products' => 'Cattle feed, Poultry feed, Goat feed, Feed supplements', 'payment' => 'net_30', 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            ['name' => 'AgriFeed Solutions', 'contact' => 'Sarah Chidza', 'email' => 'sarah@agrifeed.co.zw', 'phone' => '+263 77 234 5678', 'products' => 'Livestock feed, Concentrates, Mineral supplements', 'payment' => 'net_30', 'city' => 'Bulawayo', 'state' => 'Bulawayo', 'country' => 'Zimbabwe'],
            ['name' => 'Farm Nutrition Ltd', 'contact' => 'David Nkomo', 'email' => 'david@farmnutrition.co.zw', 'phone' => '+263 77 345 6789', 'products' => 'Animal feed, Nutritional supplements, Feed additives', 'payment' => 'net_15', 'city' => 'Gweru', 'state' => 'Midlands', 'country' => 'Zimbabwe'],
            
            // Seed Suppliers
            ['name' => 'SeedMaster Zimbabwe', 'contact' => 'Patience Moyo', 'email' => 'patience@seedmaster.co.zw', 'phone' => '+263 77 456 7890', 'products' => 'Maize seeds, Wheat seeds, Vegetable seeds, Hybrid seeds', 'payment' => 'net_30', 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            ['name' => 'AgriSeed Distributors', 'contact' => 'Tendai Chiweshe', 'email' => 'tendai@agriseed.co.zw', 'phone' => '+263 77 567 8901', 'products' => 'Crop seeds, Legume seeds, Certified seeds', 'payment' => 'net_30', 'city' => 'Mutare', 'state' => 'Manicaland', 'country' => 'Zimbabwe'],
            
            // Fertilizer Suppliers
            ['name' => 'Fertilizer Plus', 'contact' => 'Michael Sibanda', 'email' => 'michael@fertilizerplus.co.zw', 'phone' => '+263 77 678 9012', 'products' => 'NPK fertilizers, Urea, Organic fertilizers, Soil amendments', 'payment' => 'net_30', 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            ['name' => 'AgriChem Supplies', 'contact' => 'Grace Ndlovu', 'email' => 'grace@agrichem.co.zw', 'phone' => '+263 77 789 0123', 'products' => 'Chemical fertilizers, Organic compost, Soil conditioners', 'payment' => 'net_60', 'city' => 'Bulawayo', 'state' => 'Bulawayo', 'country' => 'Zimbabwe'],
            
            // Veterinary Suppliers
            ['name' => 'VetCare Pharmaceuticals', 'contact' => 'Dr. James Mupfumi', 'email' => 'james@vetcare.co.zw', 'phone' => '+263 77 890 1234', 'products' => 'Veterinary medicines, Vaccines, Antibiotics, Animal health products', 'payment' => 'net_30', 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            ['name' => 'Animal Health Solutions', 'contact' => 'Dr. Linda Chikwanda', 'email' => 'linda@animalhealth.co.zw', 'phone' => '+263 77 901 2345', 'products' => 'Veterinary supplies, Medications, Dewormers, Vaccines', 'payment' => 'net_15', 'city' => 'Gweru', 'state' => 'Midlands', 'country' => 'Zimbabwe'],
            
            // Equipment Suppliers
            ['name' => 'Farm Machinery Co.', 'contact' => 'Robert Makoni', 'email' => 'robert@farmmachinery.co.zw', 'phone' => '+263 77 012 3456', 'products' => 'Tractors, Farm implements, Irrigation equipment, Machinery parts', 'payment' => 'net_60', 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            ['name' => 'AgriTech Equipment', 'contact' => 'Peter Dube', 'email' => 'peter@agritech.co.zw', 'phone' => '+263 77 123 4567', 'products' => 'Farm equipment, Tools, Irrigation systems, Maintenance services', 'payment' => 'net_30', 'city' => 'Bulawayo', 'state' => 'Bulawayo', 'country' => 'Zimbabwe'],
            
            // Pesticide Suppliers
            ['name' => 'Crop Protection Ltd', 'contact' => 'Anna Muzenda', 'email' => 'anna@cropprotection.co.zw', 'phone' => '+263 77 234 5678', 'products' => 'Pesticides, Herbicides, Fungicides, Crop protection chemicals', 'payment' => 'net_30', 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            ['name' => 'AgriSpray Solutions', 'contact' => 'Thomas Moyo', 'email' => 'thomas@agrispray.co.zw', 'phone' => '+263 77 345 6789', 'products' => 'Spray chemicals, Pest control products, Agricultural chemicals', 'payment' => 'net_30', 'city' => 'Gweru', 'state' => 'Midlands', 'country' => 'Zimbabwe'],
            
            // Transportation/Logistics
            ['name' => 'Farm Logistics Express', 'contact' => 'Charles Ncube', 'email' => 'charles@farmlogistics.co.zw', 'phone' => '+263 77 456 7890', 'products' => 'Transportation services, Logistics, Freight services', 'payment' => 'cash', 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            
            // General Supplies
            ['name' => 'Farm Supplies Warehouse', 'contact' => 'Mary Chidza', 'email' => 'mary@farmsupplies.co.zw', 'phone' => '+263 77 567 8901', 'products' => 'General farm supplies, Tools, Equipment, Consumables', 'payment' => 'net_30', 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            ['name' => 'AgriMart Wholesale', 'contact' => 'Joseph Mupfumi', 'email' => 'joseph@agrimart.co.zw', 'phone' => '+263 77 678 9012', 'products' => 'Farm supplies, Equipment, Tools, General merchandise', 'payment' => 'net_30', 'city' => 'Bulawayo', 'state' => 'Bulawayo', 'country' => 'Zimbabwe'],
        ];

        $paymentTerms = ['net_15', 'net_30', 'net_60', 'cash', 'other'];
        $addresses = [
            '123 Farm Supply Road',
            '456 Agricultural Avenue',
            '789 Rural Street',
            '321 Farm Lane',
            '654 Supply Boulevard',
        ];

        foreach ($supplierData as $index => $supplierInfo) {
            $isActive = rand(0, 9) < 8; // 80% active
            
            $suppliers[] = [
                'farm_id' => $farm->id,
                'name' => $supplierInfo['name'],
                'contact_person' => $supplierInfo['contact'],
                'email' => $supplierInfo['email'],
                'phone' => $supplierInfo['phone'],
                'address' => $addresses[array_rand($addresses)],
                'city' => $supplierInfo['city'],
                'state' => $supplierInfo['state'],
                'country' => $supplierInfo['country'],
                'postal_code' => str_pad(rand(1000, 9999), 4, '0', STR_PAD_LEFT),
                'products_services' => $supplierInfo['products'],
                'payment_terms' => $supplierInfo['payment'],
                'tax_id' => 'TAX-' . str_pad($index + 1, 6, '0', STR_PAD_LEFT),
                'notes' => rand(0, 1) ? 'Reliable supplier, good service' : null,
                'is_active' => $isActive,
                'created_at' => Carbon::now()->subMonths(rand(0, 24)),
                'updated_at' => Carbon::now()->subMonths(rand(0, 24)),
            ];
        }

        // Insert in batches
        foreach (array_chunk($suppliers, 10) as $chunk) {
            Supplier::insert($chunk);
        }

        $this->command->info('Created ' . count($suppliers) . ' suppliers for farm: ' . $farm->name);
    }
}

