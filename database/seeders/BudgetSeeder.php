<?php

namespace Database\Seeders;

use App\Models\Budget;
use App\Models\Farm;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class BudgetSeeder extends Seeder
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

        // Clear existing budgets for this farm
        Budget::where('farm_id', $farm->id)->delete();

        $budgets = [];
        $currencies = ['USD', 'ZAR', 'ZIG'];
        $periods = ['monthly', 'quarterly', 'yearly'];
        $statuses = ['draft', 'active', 'completed', 'cancelled'];
        
        // Budget categories
        $categories = [
            'Livestock' => ['Feed', 'Veterinary', 'Breeding', 'Equipment'],
            'Crops' => ['Seeds', 'Fertilizers', 'Pesticides', 'Irrigation'],
            'Labor' => ['Wages', 'Benefits', 'Training'],
            'Equipment' => ['Maintenance', 'Fuel', 'Repairs', 'New Purchases'],
            'Infrastructure' => ['Buildings', 'Fences', 'Irrigation Systems'],
            'Marketing' => ['Advertising', 'Transportation', 'Packaging'],
            'Administration' => ['Office Supplies', 'Utilities', 'Insurance'],
        ];

        // Current year and previous year
        $currentYear = (int) date('Y');
        $previousYear = $currentYear - 1;

        // Create budgets for different periods and years
        $budgetData = [
            // Annual budgets
            [
                'name' => 'Annual Farm Budget ' . $currentYear,
                'description' => 'Comprehensive annual budget for all farm operations',
                'fiscal_year' => $currentYear,
                'period' => 'yearly',
                'total_budget' => 500000,
                'start_date' => Carbon::create($currentYear, 1, 1),
                'end_date' => Carbon::create($currentYear, 12, 31),
                'status' => 'active',
            ],
            [
                'name' => 'Annual Farm Budget ' . $previousYear,
                'description' => 'Previous year annual budget',
                'fiscal_year' => $previousYear,
                'period' => 'yearly',
                'total_budget' => 450000,
                'start_date' => Carbon::create($previousYear, 1, 1),
                'end_date' => Carbon::create($previousYear, 12, 31),
                'status' => 'completed',
            ],
            
            // Quarterly budgets for current year
            [
                'name' => 'Q1 Budget ' . $currentYear,
                'description' => 'First quarter budget',
                'fiscal_year' => $currentYear,
                'period' => 'quarterly',
                'total_budget' => 125000,
                'start_date' => Carbon::create($currentYear, 1, 1),
                'end_date' => Carbon::create($currentYear, 3, 31),
                'status' => 'completed',
            ],
            [
                'name' => 'Q2 Budget ' . $currentYear,
                'description' => 'Second quarter budget',
                'fiscal_year' => $currentYear,
                'period' => 'quarterly',
                'total_budget' => 125000,
                'start_date' => Carbon::create($currentYear, 4, 1),
                'end_date' => Carbon::create($currentYear, 6, 30),
                'status' => 'completed',
            ],
            [
                'name' => 'Q3 Budget ' . $currentYear,
                'description' => 'Third quarter budget',
                'fiscal_year' => $currentYear,
                'period' => 'quarterly',
                'total_budget' => 125000,
                'start_date' => Carbon::create($currentYear, 7, 1),
                'end_date' => Carbon::create($currentYear, 9, 30),
                'status' => 'active',
            ],
            [
                'name' => 'Q4 Budget ' . $currentYear,
                'description' => 'Fourth quarter budget',
                'fiscal_year' => $currentYear,
                'period' => 'quarterly',
                'total_budget' => 125000,
                'start_date' => Carbon::create($currentYear, 10, 1),
                'end_date' => Carbon::create($currentYear, 12, 31),
                'status' => 'draft',
            ],
            
            // Category-specific budgets
            [
                'name' => 'Livestock Budget ' . $currentYear,
                'description' => 'Budget for livestock operations',
                'fiscal_year' => $currentYear,
                'period' => 'yearly',
                'total_budget' => 200000,
                'start_date' => Carbon::create($currentYear, 1, 1),
                'end_date' => Carbon::create($currentYear, 12, 31),
                'status' => 'active',
            ],
            [
                'name' => 'Crop Production Budget ' . $currentYear,
                'description' => 'Budget for crop production',
                'fiscal_year' => $currentYear,
                'period' => 'yearly',
                'total_budget' => 180000,
                'start_date' => Carbon::create($currentYear, 1, 1),
                'end_date' => Carbon::create($currentYear, 12, 31),
                'status' => 'active',
            ],
            [
                'name' => 'Equipment Budget ' . $currentYear,
                'description' => 'Budget for equipment and maintenance',
                'fiscal_year' => $currentYear,
                'period' => 'yearly',
                'total_budget' => 50000,
                'start_date' => Carbon::create($currentYear, 1, 1),
                'end_date' => Carbon::create($currentYear, 12, 31),
                'status' => 'active',
            ],
        ];

        foreach ($budgetData as $budgetInfo) {
            $currency = $currencies[array_rand($currencies)];
            
            // Calculate spent amount (varies by status)
            $spentAmount = match($budgetInfo['status']) {
                'completed' => $budgetInfo['total_budget'] * (rand(90, 110) / 100), // 90-110% of budget
                'active' => $budgetInfo['total_budget'] * (rand(30, 80) / 100), // 30-80% spent
                'draft' => 0,
                'cancelled' => $budgetInfo['total_budget'] * (rand(0, 50) / 100),
                default => 0,
            };
            
            // Create category budgets breakdown
            $categoryBudgets = [];
            $remainingBudget = $budgetInfo['total_budget'];
            $categoryKeys = array_keys($categories);
            
            // Allocate budget to categories
            foreach ($categoryKeys as $index => $category) {
                if ($index === count($categoryKeys) - 1) {
                    // Last category gets remaining budget
                    $categoryBudgets[$category] = $remainingBudget;
                } else {
                    $percentage = rand(5, 25); // 5-25% per category
                    $categoryBudget = $budgetInfo['total_budget'] * ($percentage / 100);
                    $categoryBudgets[$category] = round($categoryBudget, 2);
                    $remainingBudget -= $categoryBudget;
                }
            }
            
            $budgets[] = [
                'farm_id' => $farm->id,
                'name' => $budgetInfo['name'],
                'description' => $budgetInfo['description'],
                'fiscal_year' => $budgetInfo['fiscal_year'],
                'period' => $budgetInfo['period'],
                'total_budget' => $budgetInfo['total_budget'],
                'spent_amount' => round($spentAmount, 2),
                'currency' => $currency,
                'category_budgets' => json_encode($categoryBudgets),
                'start_date' => $budgetInfo['start_date'],
                'end_date' => $budgetInfo['end_date'],
                'status' => $budgetInfo['status'],
                'notes' => rand(0, 1) ? 'Budget tracking on schedule' : null,
                'created_at' => $budgetInfo['start_date'],
                'updated_at' => now(),
            ];
        }

        // Insert in batches
        foreach (array_chunk($budgets, 10) as $chunk) {
            Budget::insert($chunk);
        }

        $this->command->info('Created ' . count($budgets) . ' budgets for farm: ' . $farm->name);
    }
}

