<?php

namespace Database\Seeders;

use App\Models\Farm;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class FarmSeeder extends Seeder
{
    public function run(): void
    {
        // Ensure required roles exist
        foreach (['admin', 'manager', 'staff'] as $roleName) {
            Role::firstOrCreate(
                ['name' => $roleName, 'guard_name' => 'web'],
                ['guard_name' => 'web']
            );
        }

        // Create sample farms
        $farm1 = Farm::firstOrCreate(
            ['email' => 'main@ellongwani.com'],
            [
                'name' => 'Ellongwani Main Farm',
                'description' => 'Main farm location with mixed livestock and crops',
                'address' => '123 Farm Road',
                'city' => 'Harare',
                'state' => 'Harare',
                'country' => 'Zimbabwe',
                'postal_code' => '0000',
                'phone' => '+263 123 456 789',
                'timezone' => 'Africa/Harare',
                'currency' => 'USD',
                'unit_system' => 'metric',
                'is_active' => true,
            ]
        );

        $farm2 = Farm::firstOrCreate(
            ['email' => 'north@ellongwani.com'],
            [
                'name' => 'Ellongwani North Farm',
                'description' => 'Northern location specializing in livestock',
                'address' => '456 North Street',
                'city' => 'Bulawayo',
                'state' => 'Bulawayo',
                'country' => 'Zimbabwe',
                'postal_code' => '0000',
                'phone' => '+263 987 654 321',
                'timezone' => 'Africa/Harare',
                'currency' => 'ZAR',
                'unit_system' => 'metric',
                'is_active' => true,
            ]
        );

        // Create admin user
        $admin = User::firstOrCreate(
            ['email' => 'admin@ellongwani.com'],
            [
                'name' => 'Admin User',
                'password' => Hash::make('password'),
                'current_farm_id' => $farm1->id,
            ]
        );
        if (!$admin->hasRole('admin')) {
            $admin->assignRole('admin');
        }
        if (!$admin->farms()->where('farms.id', $farm1->id)->exists()) {
            $admin->farms()->attach($farm1->id, ['is_active' => true]);
        }
        if (!$admin->farms()->where('farms.id', $farm2->id)->exists()) {
            $admin->farms()->attach($farm2->id, ['is_active' => true]);
        }

        // Create manager user
        $manager = User::firstOrCreate(
            ['email' => 'manager@ellongwani.com'],
            [
                'name' => 'Farm Manager',
                'password' => Hash::make('password'),
                'current_farm_id' => $farm1->id,
            ]
        );
        if (!$manager->hasRole('manager')) {
            $manager->assignRole('manager');
        }
        if (!$manager->farms()->where('farms.id', $farm1->id)->exists()) {
            $manager->farms()->attach($farm1->id, ['is_active' => true]);
        }

        // Create staff user
        $staff = User::firstOrCreate(
            ['email' => 'staff@ellongwani.com'],
            [
                'name' => 'Farm Staff',
                'password' => Hash::make('password'),
                'current_farm_id' => $farm1->id,
            ]
        );
        if (!$staff->hasRole('staff')) {
            $staff->assignRole('staff');
        }
        if (!$staff->farms()->where('farms.id', $farm1->id)->exists()) {
            $staff->farms()->attach($farm1->id, ['is_active' => true]);
        }
    }
}
