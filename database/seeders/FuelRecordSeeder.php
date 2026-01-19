<?php

namespace Database\Seeders;

use App\Models\FuelRecord;
use App\Models\Farm;
use App\Models\Vehicle;
use App\Models\User;
use Illuminate\Database\Seeder;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Carbon\Carbon;

class FuelRecordSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $excelPath = public_path('excels/FUELS ELLONGWANI.xlsx');
        
        if (!file_exists($excelPath)) {
            $this->command->error("Excel file not found at: {$excelPath}");
            return;
        }

        $farms = Farm::all();
        if ($farms->isEmpty()) {
            $this->command->warn('No farms found. Please run FarmSeeder first.');
            return;
        }

        try {
            $spreadsheet = IOFactory::load($excelPath);
            $worksheet = $spreadsheet->getActiveSheet();
            $rows = $worksheet->toArray();
        } catch (\Exception $e) {
            $this->command->error("Error reading Excel file: " . $e->getMessage());
            return;
        }

        if (count($rows) < 2) {
            $this->command->warn('Excel file must contain at least a header row and one data row.');
            return;
        }

        // Find column indexes
        $dateIndex = null;
        $itemIndex = null;
        $quantityIndex = null;
        $unitCostIndex = null;
        $totalCostIndex = null;

        foreach ($rows[0] as $index => $header) {
            $headerLower = strtolower(trim($header ?? ''));
            if (in_array($headerLower, ['date', 'refuel date', 'refuel_date'])) {
                $dateIndex = $index;
            } elseif (in_array($headerLower, ['item', 'description', 'fuel type', 'fuel_type'])) {
                $itemIndex = $index;
            } elseif (in_array($headerLower, ['quantity', 'qty', 'amount'])) {
                $quantityIndex = $index;
            } elseif (in_array($headerLower, ['unit cost', 'unit_cost', 'price per unit', 'price_per_unit', 'price'])) {
                $unitCostIndex = $index;
            } elseif (in_array($headerLower, ['total cost', 'total_cost', 'total', 'amount'])) {
                $totalCostIndex = $index;
            }
        }

        if ($dateIndex === null || $itemIndex === null) {
            $this->command->error('Could not find required columns (DATE and ITEM) in Excel file.');
            $this->command->info('Available headers: ' . implode(', ', $rows[0]));
            return;
        }

        $defaultFarm = $farms->first();
        
        // Get or create a default vehicle for fuel records
        $defaultVehicle = Vehicle::where('farm_id', $defaultFarm->id)->first();
        if (!$defaultVehicle) {
            // Create a generic vehicle for fuel records
            $defaultVehicle = Vehicle::create([
                'farm_id' => $defaultFarm->id,
                'vehicle_number' => 'GEN-001',
                'name' => 'General Fuel Vehicle',
                'type' => 'truck',
                'make' => 'Generic',
                'model' => 'Fuel Record',
                'year' => date('Y'),
                'fuel_type' => 'diesel',
                'status' => 'active',
            ]);
            $this->command->info('Created default vehicle for fuel records');
        }

        // Get first admin user for recorded_by
        $adminUser = User::whereHas('roles', function($q) {
            $q->where('name', 'admin');
        })->first() ?? User::first();

        $imported = 0;
        $skipped = 0;

        // Process data rows (skip header row)
        for ($i = 1; $i < count($rows); $i++) {
            $row = $rows[$i];
            
            // Skip empty rows
            if (empty(array_filter($row))) {
                continue;
            }

            // Extract data
            $item = trim($row[$itemIndex] ?? '');
            if (empty($item)) {
                continue;
            }

            // Only process rows that contain DIESEL, FUEL, or PETROL
            $itemUpper = strtoupper($item);
            if (strpos($itemUpper, 'DIESEL') === false && 
                strpos($itemUpper, 'FUEL') === false && 
                strpos($itemUpper, 'PETROL') === false) {
                continue;
            }

            // Skip VAT and other non-fuel entries
            if (strpos($itemUpper, 'VAT') !== false || 
                strpos($itemUpper, 'AMOUNT') !== false && strpos($itemUpper, 'DIESEL') === false) {
                continue;
            }

            // Parse date
            $dateValue = $row[$dateIndex] ?? null;
            $refuelDate = $this->parseDate($dateValue);
            if (!$refuelDate) {
                $this->command->warn("Row " . ($i + 1) . ": Could not parse date: " . ($dateValue ?? 'empty'));
                continue;
            }

            // Parse total cost first (most reliable)
            $totalCost = $this->parseAmount($row[$totalCostIndex] ?? null);
            if ($totalCost === null || $totalCost <= 0) {
                $this->command->warn("Row " . ($i + 1) . ": Could not determine total cost for: {$item}");
                continue;
            }

            // Parse quantity and unit
            $quantityValue = trim($row[$quantityIndex] ?? '');
            $quantity = null;
            $unit = 'litres'; // Default unit

            if (!empty($quantityValue)) {
                // Try to extract number and unit from quantity (e.g., "30 LITRES", "40 LITRES")
                if (preg_match('/(\d+(?:\.\d+)?)\s*([A-Za-z]+)/i', $quantityValue, $matches)) {
                    $quantity = (float) $matches[1];
                    $unit = strtolower($matches[2]);
                } elseif (is_numeric($quantityValue)) {
                    $quantity = (float) $quantityValue;
                }
            }

            // Parse unit cost
            $unitCost = $this->parseAmount($row[$unitCostIndex] ?? null);

            // If we have total cost and unit cost, calculate quantity
            if ($quantity === null && $unitCost && $unitCost > 0) {
                $quantity = $totalCost / $unitCost;
            }

            // If we have total cost and quantity, calculate unit cost
            if (($unitCost === null || $unitCost <= 0) && $quantity && $quantity > 0) {
                $unitCost = $totalCost / $quantity;
            }

            // If we still don't have quantity or unit cost, use defaults
            if ($quantity === null || $quantity <= 0) {
                // Estimate quantity based on total cost (assume average price of $1.50 per litre)
                $estimatedUnitCost = $unitCost && $unitCost > 0 ? $unitCost : 1.50;
                $quantity = $totalCost / $estimatedUnitCost;
                $this->command->info("Row " . ($i + 1) . ": Estimated quantity for {$item} based on total cost");
            }

            if ($unitCost === null || $unitCost <= 0) {
                // Use average price if we can't determine it
                $unitCost = $totalCost / $quantity;
            }

            // Get vehicle's current odometer reading or use 0
            $odometerReading = $defaultVehicle->odometer_reading ?? 0;

            // Create fuel record
            FuelRecord::create([
                'farm_id' => $defaultFarm->id,
                'vehicle_id' => $defaultVehicle->id,
                'route_id' => null,
                'shipment_id' => null,
                'refuel_date' => $refuelDate,
                'refuel_time' => null,
                'fuel_station' => null,
                'quantity' => $quantity,
                'unit' => $unit,
                'price_per_unit' => $unitCost,
                'total_cost' => $totalCost,
                'odometer_reading' => $odometerReading,
                'currency' => $defaultFarm->currency ?? 'USD',
                'receipt_number' => null,
                'notes' => "Imported from Excel: {$item}",
                'recorded_by' => $adminUser->id ?? null,
            ]);

            $imported++;
            $this->command->info("Created fuel record: {$item} - {$quantity} {$unit} @ {$unitCost} = {$totalCost} on {$refuelDate}");
        }

        $this->command->info("Fuel record seeding completed! Imported: {$imported}, Skipped: {$skipped}");
    }

    /**
     * Parse date from various formats
     */
    private function parseDate($value): ?string
    {
        if (empty($value)) {
            return null;
        }

        // If it's already a date string in Y-m-d format
        if (is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}/', $value)) {
            return $value;
        }

        // If it's a DateTime object (from Excel)
        if ($value instanceof \DateTime) {
            return $value->format('Y-m-d');
        }

        // If it's a DateTimeInterface (Carbon, etc.)
        if ($value instanceof \DateTimeInterface) {
            return $value->format('Y-m-d');
        }

        // Try to parse as Excel date (numeric value)
        if (is_numeric($value)) {
            try {
                $timestamp = \PhpOffice\PhpSpreadsheet\Shared\Date::excelToTimestamp((float) $value);
                return date('Y-m-d', $timestamp);
            } catch (\Exception $e) {
                // If Excel date conversion fails, try as Unix timestamp
                if ($value > 1000000000) { // Likely a Unix timestamp
                    return date('Y-m-d', (int) $value);
                }
            }
        }

        // Try strtotime for string dates
        if (is_string($value)) {
            // Try common date formats (d/m/Y, m/d/Y, etc.)
            $formats = ['d/m/Y', 'm/d/Y', 'Y-m-d', 'd-m-Y', 'Y/m/d', 'd/m/y', 'm/d/y'];
            foreach ($formats as $format) {
                $date = \DateTime::createFromFormat($format, $value);
                if ($date !== false) {
                    return $date->format('Y-m-d');
                }
            }

            // Try strtotime as fallback
            $timestamp = strtotime($value);
            if ($timestamp !== false) {
                return date('Y-m-d', $timestamp);
            }
        }

        return null;
    }

    /**
     * Parse amount from various formats (removes currency symbols, commas, etc.)
     */
    private function parseAmount($value): ?float
    {
        if (empty($value)) {
            return null;
        }

        if (is_numeric($value)) {
            return (float) $value;
        }

        if (is_string($value)) {
            // Remove currency symbols, commas, and spaces
            $cleaned = preg_replace('/[^\d.-]/', '', $value);
            if (is_numeric($cleaned)) {
                return (float) $cleaned;
            }
        }

        return null;
    }
}
