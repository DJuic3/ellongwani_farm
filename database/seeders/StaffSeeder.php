<?php

namespace Database\Seeders;

use App\Models\Staff;
use App\Models\User;
use App\Models\Farm;
use App\Models\Position;
use App\Models\Department;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;
use PhpOffice\PhpSpreadsheet\IOFactory;

class StaffSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $excelPath = public_path('excels/staff.xlsx');
        
        if (!file_exists($excelPath)) {
            $this->command->error("Excel file not found at: {$excelPath}");
            return;
        }

        $farms = Farm::all();
        if ($farms->isEmpty()) {
            $this->command->warn('No farms found. Please run FarmSeeder first.');
            return;
        }

        $positions = Position::where('is_active', true)->get();
        $departments = Department::where('is_active', true)->get();

        if ($positions->isEmpty() || $departments->isEmpty()) {
            $this->command->warn('No positions or departments found. Please run PositionDepartmentSeeder first.');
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

        // Get header row (first row)
        $headers = array_map('strtolower', array_map('trim', array_filter($rows[0])));
        
        // Find column indexes
        $nameIndex = null;
        $sexIndex = null;
        $idIndex = null;
        $phoneIndex = null;

        foreach ($rows[0] as $index => $header) {
            $headerLower = strtolower(trim($header ?? ''));
            if (in_array($headerLower, ['name', 'full name', 'fullname'])) {
                $nameIndex = $index;
            } elseif (in_array($headerLower, ['sex', 'gender'])) {
                $sexIndex = $index;
            } elseif (in_array($headerLower, ['id', 'national id', 'national_id', 'id number'])) {
                $idIndex = $index;
            } elseif (in_array($headerLower, ['cellphone', 'phone', 'mobile', 'contact', 'telephone'])) {
                $phoneIndex = $index;
            }
        }

        if ($nameIndex === null) {
            $this->command->error('Could not find NAME column in Excel file.');
            $this->command->info('Available headers: ' . implode(', ', $rows[0]));
            return;
        }

        $this->command->info("Found columns - Name: {$nameIndex}, Sex: " . ($sexIndex ?? 'N/A') . ", ID: " . ($idIndex ?? 'N/A') . ", Phone: " . ($phoneIndex ?? 'N/A'));

        $defaultFarm = $farms->first();
        $defaultPosition = $positions->firstWhere('name', 'Farm Worker') ?? $positions->first();
        $defaultDepartment = $departments->firstWhere('name', 'Livestock') ?? $departments->first();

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
            $fullName = trim($row[$nameIndex] ?? '');
            if (empty($fullName)) {
                $this->command->warn("Row " . ($i + 1) . ": Empty name, skipping");
                continue;
            }

            // Skip rows that look like section headers (e.g., "CASUALS")
            if (strtoupper($fullName) === $fullName && strlen($fullName) < 20 && !preg_match('/\s/', $fullName)) {
                $this->command->info("Row " . ($i + 1) . ": Skipping section header: {$fullName}");
                continue;
            }

            $sex = strtoupper(trim($row[$sexIndex] ?? ''));
            $nationalId = trim($row[$idIndex] ?? '');
            $phone = trim($row[$phoneIndex] ?? '');

            // Parse name into first and last name
            $nameParts = explode(' ', $fullName, 2);
            $firstName = $nameParts[0] ?? 'Unknown';
            $lastName = $nameParts[1] ?? 'User';

            // Generate email from name
            $emailBase = strtolower($firstName . '.' . $lastName);
            $emailBase = preg_replace('/[^a-z0-9]/', '', $emailBase);
            $email = $emailBase . '@ellongwani.com';
            
            // Ensure unique email
            $emailCounter = 1;
            while (User::where('email', $email)->exists()) {
                $email = $emailBase . $emailCounter . '@ellongwani.com';
                $emailCounter++;
            }

            // Check if user already exists
            $user = User::where('email', $email)->first();
            
            if (!$user) {
                // Create user account
                $user = User::create([
                    'name' => $fullName,
                    'email' => $email,
                    'password' => Hash::make('password'), // Default password
                    'current_farm_id' => $defaultFarm->id,
                    'password_changed_at' => null, // Require password change on first login
                ]);

                // Assign staff role
                $staffRole = \Spatie\Permission\Models\Role::where('name', 'staff')->first();
                if ($staffRole) {
                    $user->assignRole('staff');
                }

                // Attach to farm
                $user->farms()->attach($defaultFarm->id, ['is_active' => true]);
            }

            // Check if staff record already exists
            if (Staff::where('user_id', $user->id)->exists()) {
                $skipped++;
                $this->command->info("Staff record already exists for: {$fullName}");
                continue;
            }

            // Generate unique employee ID
            $employeeId = 'EMP-' . strtoupper(Str::random(8));
            while (Staff::where('employee_id', $employeeId)->exists()) {
                $employeeId = 'EMP-' . strtoupper(Str::random(8));
            }

            // Clean phone number (remove slashes, keep first number if multiple)
            if (!empty($phone)) {
                $phone = preg_replace('/[^0-9]/', '', $phone);
                if (strlen($phone) > 0 && !str_starts_with($phone, '+')) {
                    // Add country code if it's a local number
                    if (strlen($phone) == 9) {
                        $phone = '+263' . $phone;
                    } elseif (strlen($phone) == 12 && str_starts_with($phone, '263')) {
                        $phone = '+' . $phone;
                    }
                }
            }

            // Create staff record
            Staff::create([
                'farm_id' => $defaultFarm->id,
                'user_id' => $user->id,
                'employee_id' => $employeeId,
                'first_name' => $firstName,
                'last_name' => $lastName,
                'email' => $email,
                'phone' => !empty($phone) ? $phone : null,
                'address' => null,
                'date_of_birth' => null,
                'hire_date' => Carbon::now()->subMonths(rand(1, 12)), // Random hire date in past year
                'employment_type' => 'full_time',
                'position_id' => $defaultPosition->id,
                'department_id' => $defaultDepartment->id,
                'manager_id' => null,
                'wage_type' => 'hourly',
                'wage_amount' => 15,
                'currency' => $defaultFarm->currency ?? 'USD',
                'status' => 'active',
                'notes' => !empty($nationalId) ? "National ID: {$nationalId}" : null,
            ]);

            $imported++;
            $this->command->info("Created staff record for: {$fullName} ({$email})");
        }

        $this->command->info("Staff seeding completed! Imported: {$imported}, Skipped: {$skipped}");
    }
}
