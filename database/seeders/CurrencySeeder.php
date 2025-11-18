<?php

namespace Database\Seeders;

use App\Models\Currency;
use Illuminate\Database\Seeder;

class CurrencySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $currencies = [
            [
                'code' => 'USD',
                'name' => 'US Dollar',
                'symbol' => '$',
                'rate_to_usd' => 1.0000,
                'is_default' => true,
                'is_active' => true,
                'decimal_places' => 2,
            ],
            [
                'code' => 'ZIG',
                'name' => 'Zimbabwe Gold',
                'symbol' => 'ZIG',
                'rate_to_usd' => 38.0000, // 1 USD = 38 ZIG
                'is_default' => false,
                'is_active' => true,
                'decimal_places' => 2,
            ],
            [
                'code' => 'ZAR',
                'name' => 'South African Rand',
                'symbol' => 'R',
                'rate_to_usd' => 20.0000, // 1 USD = 20 ZAR
                'is_default' => false,
                'is_active' => true,
                'decimal_places' => 2,
            ],
        ];

        foreach ($currencies as $currency) {
            Currency::updateOrCreate(
                ['code' => $currency['code']],
                $currency
            );
        }
    }
}
