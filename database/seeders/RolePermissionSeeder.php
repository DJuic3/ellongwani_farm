<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create permissions
        $permissions = [
            // Livestock
            'view livestock', 'create livestock', 'edit livestock', 'delete livestock',
            'view animal health', 'create animal health', 'edit animal health', 'delete animal health',
            'view breeding', 'create breeding', 'edit breeding', 'delete breeding',
            'view production', 'create production', 'edit production', 'delete production',
            
            // Horticulture
            'view crops', 'create crops', 'edit crops', 'delete crops',
            'view soil health', 'create soil health', 'edit soil health', 'delete soil health',
            'view irrigation', 'create irrigation', 'edit irrigation', 'delete irrigation',
            'view pests', 'create pests', 'edit pests', 'delete pests',
            
            // Financial
            'view finances', 'create finances', 'edit finances', 'delete finances',
            'view budgets', 'create budgets', 'edit budgets', 'delete budgets',
            'view invoices', 'create invoices', 'edit invoices', 'delete invoices',
            
            // Staff
            'view staff', 'create staff', 'edit staff', 'delete staff',
            'view attendance', 'create attendance', 'edit attendance', 'delete attendance',
            
            // Suppliers & Customers
            'view suppliers', 'create suppliers', 'edit suppliers', 'delete suppliers',
            'view customers', 'create customers', 'edit customers', 'delete customers',
            
            // Equipment
            'view equipment', 'create equipment', 'edit equipment', 'delete equipment',
            
            // Reports
            'view reports', 'export reports',
            
            // Settings
            'manage settings', 'manage users', 'manage roles',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        // Create roles
        $admin = Role::firstOrCreate(['name' => 'admin']);
        $manager = Role::firstOrCreate(['name' => 'manager']);
        $staff = Role::firstOrCreate(['name' => 'staff']);
        $viewer = Role::firstOrCreate(['name' => 'viewer']);

        // Assign permissions to roles
        $admin->givePermissionTo(Permission::all());
        
        $manager->givePermissionTo([
            'view livestock', 'create livestock', 'edit livestock',
            'view animal health', 'create animal health', 'edit animal health',
            'view breeding', 'create breeding', 'edit breeding',
            'view production', 'create production', 'edit production',
            'view crops', 'create crops', 'edit crops',
            'view soil health', 'create soil health', 'edit soil health',
            'view irrigation', 'create irrigation', 'edit irrigation',
            'view pests', 'create pests', 'edit pests',
            'view finances', 'create finances', 'edit finances',
            'view budgets', 'create budgets', 'edit budgets',
            'view invoices', 'create invoices', 'edit invoices',
            'view staff', 'create staff', 'edit staff',
            'view attendance', 'create attendance', 'edit attendance',
            'view suppliers', 'create suppliers', 'edit suppliers',
            'view customers', 'create customers', 'edit customers',
            'view equipment', 'create equipment', 'edit equipment',
            'view reports', 'export reports',
        ]);

        $staff->givePermissionTo([
            'view livestock', 'create livestock', 'edit livestock',
            'view animal health', 'create animal health',
            'view breeding', 'create breeding',
            'view production', 'create production',
            'view crops', 'create crops', 'edit crops',
            'view soil health', 'create soil health',
            'view irrigation', 'create irrigation',
            'view pests', 'create pests',
            'view attendance', 'create attendance',
            'view equipment',
        ]);

        $viewer->givePermissionTo([
            'view livestock', 'view animal health', 'view breeding', 'view production',
            'view crops', 'view soil health', 'view irrigation', 'view pests',
            'view finances', 'view budgets', 'view invoices',
            'view staff', 'view attendance',
            'view suppliers', 'view customers',
            'view equipment', 'view reports',
        ]);
    }
}
