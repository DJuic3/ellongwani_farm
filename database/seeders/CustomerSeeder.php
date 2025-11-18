<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\Farm;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class CustomerSeeder extends Seeder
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

        // Clear existing customers for this farm
        Customer::where('farm_id', $farm->id)->delete();

        $customers = [];

        // Customer data with various types
        $customerData = [
            // Individual Customers
            ['name' => 'John Moyo', 'contact' => 'John Moyo', 'email' => 'john.moyo@email.com', 'phone' => '+263 77 111 2222', 'type' => 'individual', 'credit' => 500, 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            ['name' => 'Sarah Chidza', 'contact' => 'Sarah Chidza', 'email' => 'sarah.chidza@email.com', 'phone' => '+263 77 222 3333', 'type' => 'individual', 'credit' => 300, 'city' => 'Bulawayo', 'state' => 'Bulawayo', 'country' => 'Zimbabwe'],
            ['name' => 'David Nkomo', 'contact' => 'David Nkomo', 'email' => 'david.nkomo@email.com', 'phone' => '+263 77 333 4444', 'type' => 'individual', 'credit' => 1000, 'city' => 'Gweru', 'state' => 'Midlands', 'country' => 'Zimbabwe'],
            ['name' => 'Patience Moyo', 'contact' => 'Patience Moyo', 'email' => 'patience.moyo@email.com', 'phone' => '+263 77 444 5555', 'type' => 'individual', 'credit' => 750, 'city' => 'Mutare', 'state' => 'Manicaland', 'country' => 'Zimbabwe'],
            ['name' => 'Michael Sibanda', 'contact' => 'Michael Sibanda', 'email' => 'michael.sibanda@email.com', 'phone' => '+263 77 555 6666', 'type' => 'individual', 'credit' => 400, 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            
            // Business Customers
            ['name' => 'Harare Fresh Market', 'contact' => 'Grace Ndlovu', 'email' => 'grace@hararefresh.co.zw', 'phone' => '+263 77 666 7777', 'type' => 'business', 'credit' => 5000, 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            ['name' => 'Bulawayo Grocers Ltd', 'contact' => 'James Mupfumi', 'email' => 'james@bulawayogrocers.co.zw', 'phone' => '+263 77 777 8888', 'type' => 'business', 'credit' => 8000, 'city' => 'Bulawayo', 'state' => 'Bulawayo', 'country' => 'Zimbabwe'],
            ['name' => 'Midlands Food Distributors', 'contact' => 'Linda Chikwanda', 'email' => 'linda@midlandsfood.co.zw', 'phone' => '+263 77 888 9999', 'type' => 'business', 'credit' => 10000, 'city' => 'Gweru', 'state' => 'Midlands', 'country' => 'Zimbabwe'],
            ['name' => 'Eastern Province Markets', 'contact' => 'Robert Makoni', 'email' => 'robert@easternmarkets.co.zw', 'phone' => '+263 77 999 0000', 'type' => 'business', 'credit' => 6000, 'city' => 'Mutare', 'state' => 'Manicaland', 'country' => 'Zimbabwe'],
            ['name' => 'Central Food Hub', 'contact' => 'Peter Dube', 'email' => 'peter@centralfoodhub.co.zw', 'phone' => '+263 77 000 1111', 'type' => 'business', 'credit' => 7500, 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            
            // Wholesale Customers
            ['name' => 'Zimbabwe Wholesale Co.', 'contact' => 'Anna Muzenda', 'email' => 'anna@zwco.co.zw', 'phone' => '+263 77 111 2222', 'type' => 'wholesale', 'credit' => 50000, 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            ['name' => 'National Distributors Ltd', 'contact' => 'Thomas Moyo', 'email' => 'thomas@nationaldist.co.zw', 'phone' => '+263 77 222 3333', 'type' => 'wholesale', 'credit' => 75000, 'city' => 'Bulawayo', 'state' => 'Bulawayo', 'country' => 'Zimbabwe'],
            ['name' => 'AgriWholesale Network', 'contact' => 'Charles Ncube', 'email' => 'charles@agriwholesale.co.zw', 'phone' => '+263 77 333 4444', 'type' => 'wholesale', 'credit' => 100000, 'city' => 'Gweru', 'state' => 'Midlands', 'country' => 'Zimbabwe'],
            ['name' => 'Farm Produce Distributors', 'contact' => 'Mary Chidza', 'email' => 'mary@farmproduce.co.zw', 'phone' => '+263 77 444 5555', 'type' => 'wholesale', 'credit' => 60000, 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            ['name' => 'Regional Wholesale Group', 'contact' => 'Joseph Mupfumi', 'email' => 'joseph@regionalwholesale.co.zw', 'phone' => '+263 77 555 6666', 'type' => 'wholesale', 'credit' => 80000, 'city' => 'Bulawayo', 'state' => 'Bulawayo', 'country' => 'Zimbabwe'],
            
            // Retail Customers
            ['name' => 'Fresh Corner Store', 'contact' => 'Elizabeth Nkomo', 'email' => 'elizabeth@freshcorner.co.zw', 'phone' => '+263 77 666 7777', 'type' => 'retail', 'credit' => 2000, 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
            ['name' => 'Village Market Shop', 'contact' => 'Daniel Sibanda', 'email' => 'daniel@villagemarket.co.zw', 'phone' => '+263 77 777 8888', 'type' => 'retail', 'credit' => 1500, 'city' => 'Gweru', 'state' => 'Midlands', 'country' => 'Zimbabwe'],
            ['name' => 'Farm Fresh Retail', 'contact' => 'Ruth Moyo', 'email' => 'ruth@farmfreshretail.co.zw', 'phone' => '+263 77 888 9999', 'type' => 'retail', 'credit' => 3000, 'city' => 'Bulawayo', 'state' => 'Bulawayo', 'country' => 'Zimbabwe'],
            ['name' => 'Local Grocery Store', 'contact' => 'Samuel Chidza', 'email' => 'samuel@localgrocery.co.zw', 'phone' => '+263 77 999 0000', 'type' => 'retail', 'credit' => 2500, 'city' => 'Mutare', 'state' => 'Manicaland', 'country' => 'Zimbabwe'],
            ['name' => 'Community Market', 'contact' => 'Esther Ndlovu', 'email' => 'esther@communitymarket.co.zw', 'phone' => '+263 77 000 1111', 'type' => 'retail', 'credit' => 1800, 'city' => 'Harare', 'state' => 'Harare', 'country' => 'Zimbabwe'],
        ];

        $currencies = ['USD', 'ZAR', 'ZIG'];
        $addresses = [
            '123 Main Street',
            '456 Market Road',
            '789 Business Avenue',
            '321 Commercial Street',
            '654 Trade Boulevard',
        ];

        foreach ($customerData as $index => $customerInfo) {
            $isActive = rand(0, 9) < 8; // 80% active
            
            // Credit limit varies by customer type
            $creditLimitMap = [
                'individual' => rand(200, 2000),
                'business' => rand(3000, 15000),
                'wholesale' => rand(30000, 150000),
                'retail' => rand(1000, 5000),
            ];
            $creditLimit = $creditLimitMap[$customerInfo['type']] ?? rand(500, 5000);
            
            $currency = $currencies[array_rand($currencies)];
            
            $customers[] = [
                'farm_id' => $farm->id,
                'name' => $customerInfo['name'],
                'contact_person' => $customerInfo['contact'],
                'email' => $customerInfo['email'],
                'phone' => $customerInfo['phone'],
                'address' => $addresses[array_rand($addresses)],
                'city' => $customerInfo['city'],
                'state' => $customerInfo['state'],
                'country' => $customerInfo['country'],
                'postal_code' => str_pad(rand(1000, 9999), 4, '0', STR_PAD_LEFT),
                'customer_type' => $customerInfo['type'],
                'tax_id' => 'TAX-' . str_pad($index + 1, 6, '0', STR_PAD_LEFT),
                'credit_limit' => $creditLimit,
                'currency' => $currency,
                'notes' => rand(0, 1) ? 'Regular customer, good payment history' : null,
                'is_active' => $isActive,
                'created_at' => Carbon::now()->subMonths(rand(0, 24)),
                'updated_at' => Carbon::now()->subMonths(rand(0, 24)),
            ];
        }

        // Insert in batches
        foreach (array_chunk($customers, 10) as $chunk) {
            Customer::insert($chunk);
        }

        $this->command->info('Created ' . count($customers) . ' customers for farm: ' . $farm->name);
    }
}

