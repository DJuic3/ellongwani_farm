<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Position;
use App\Models\Department;

class PositionDepartmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $positions = [
            ['name' => 'Farm Manager', 'description' => 'Oversees all farm operations'],
            ['name' => 'Livestock Supervisor', 'description' => 'Manages livestock operations'],
            ['name' => 'Crop Supervisor', 'description' => 'Manages crop production'],
            ['name' => 'Veterinarian', 'description' => 'Animal health and medical care'],
            ['name' => 'Farm Worker', 'description' => 'General farm labor'],
            ['name' => 'Irrigation Specialist', 'description' => 'Manages irrigation systems'],
            ['name' => 'Equipment Operator', 'description' => 'Operates farm machinery'],
            ['name' => 'Accountant', 'description' => 'Financial management'],
            ['name' => 'Administrative Assistant', 'description' => 'Office and administrative tasks'],
            ['name' => 'Security Guard', 'description' => 'Farm security'],
        ];

        foreach ($positions as $position) {
            Position::firstOrCreate(
                ['name' => $position['name']],
                $position
            );
        }

        $departments = [
            ['name' => 'Livestock', 'description' => 'Animal husbandry and management'],
            ['name' => 'Horticulture', 'description' => 'Crop production and management'],
            ['name' => 'Finance', 'description' => 'Financial operations'],
            ['name' => 'Administration', 'description' => 'Administrative functions'],
            ['name' => 'Maintenance', 'description' => 'Equipment and facility maintenance'],
            ['name' => 'Security', 'description' => 'Farm security'],
            ['name' => 'Sales & Marketing', 'description' => 'Sales and customer relations'],
        ];

        foreach ($departments as $department) {
            Department::firstOrCreate(
                ['name' => $department['name']],
                $department
            );
        }
    }
}
