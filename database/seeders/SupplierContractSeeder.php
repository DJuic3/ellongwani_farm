<?php

namespace Database\Seeders;

use App\Models\Farm;
use App\Models\Supplier;
use App\Models\SupplierContract;
use App\Models\User;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class SupplierContractSeeder extends Seeder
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
        $suppliers = Supplier::where('farm_id', $farm->id)->where('is_active', true)->get();
        
        if ($suppliers->isEmpty()) {
            $this->command->warn('No active suppliers found. Please run SupplierSeeder first.');
            return;
        }

        $users = User::all();
        $createdBy = $users->first();

        // Clear existing contracts for this farm
        SupplierContract::where('farm_id', $farm->id)->delete();

        $contracts = [];
        $contractTypes = ['supply', 'service', 'maintenance', 'exclusive', 'other'];
        $statuses = ['draft', 'active', 'active', 'active', 'expired', 'terminated', 'renewed'];
        $currencies = ['USD', 'ZAR', 'ZIG'];
        $contractTitles = [
            'Annual Supply Agreement',
            'Exclusive Supply Contract',
            'Service Agreement',
            'Maintenance Contract',
            'Multi-Year Supply Contract',
            'Seasonal Supply Agreement',
            'Equipment Lease Agreement',
        ];

        $contractCounter = 1;

        foreach ($suppliers as $supplier) {
            // Create 1-3 contracts per supplier
            $numContracts = rand(1, 3);
            
            for ($i = 0; $i < $numContracts; $i++) {
                $contractNumber = 'CNT-' . date('Y') . '-' . str_pad($contractCounter++, 6, '0', STR_PAD_LEFT);
                $contractType = $contractTypes[array_rand($contractTypes)];
                $status = $statuses[array_rand($statuses)];
                
                // Start date in the past
                $startDate = Carbon::now()->subMonths(rand(0, 24))->subDays(rand(0, 30));
                
                // End date (some contracts are ongoing, some expired)
                $hasEndDate = rand(0, 1);
                $endDate = $hasEndDate 
                    ? $startDate->copy()->addMonths(rand(6, 36))
                    : null;
                
                // If contract has end date and it's in the past, mark as expired
                if ($endDate && $endDate->isPast() && $status === 'active') {
                    $status = 'expired';
                }
                
                $totalValue = rand(5000, 500000);
                $currency = $currencies[array_rand($currencies)];
                
                $title = $contractTitles[array_rand($contractTitles)] . ' - ' . $supplier->name;
                $description = "Contract for supply of {$supplier->products_services} to {$farm->name}.";
                
                $paymentTermsMap = [
                    'net_15' => 'Payment due within 15 days of invoice date',
                    'net_30' => 'Payment due within 30 days of invoice date',
                    'net_60' => 'Payment due within 60 days of invoice date',
                    'cash' => 'Cash on delivery',
                ];
                $paymentTerms = $paymentTermsMap[$supplier->payment_terms] ?? 'Payment terms as agreed';
                
                $termsConditions = "This contract governs the supply relationship between {$supplier->name} and {$farm->name}. All deliveries must meet quality standards. Disputes will be resolved through arbitration.";
                
                // Renewal information
                $renewalPeriodMonths = rand(0, 1) ? rand(12, 36) : null;
                $renewalDate = $renewalPeriodMonths && $endDate 
                    ? $endDate->copy()->subMonths(1) 
                    : null;
                
                $contracts[] = [
                    'farm_id' => $farm->id,
                    'supplier_id' => $supplier->id,
                    'contract_number' => $contractNumber,
                    'title' => $title,
                    'description' => $description,
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'status' => $status,
                    'contract_type' => $contractType,
                    'total_value' => $totalValue,
                    'currency' => $currency,
                    'terms_conditions' => $termsConditions,
                    'payment_terms' => $paymentTerms,
                    'renewal_period_months' => $renewalPeriodMonths,
                    'renewal_date' => $renewalDate,
                    'notes' => rand(0, 1) ? 'Contract is performing well, supplier is reliable' : null,
                    'attachments' => null,
                    'created_by' => $createdBy ? $createdBy->id : null,
                    'created_at' => $startDate,
                    'updated_at' => now(),
                ];
            }
        }

        // Insert in batches
        foreach (array_chunk($contracts, 10) as $chunk) {
            SupplierContract::insert($chunk);
        }

        $this->command->info('Created ' . count($contracts) . ' supplier contracts for ' . $suppliers->count() . ' suppliers.');
    }
}

