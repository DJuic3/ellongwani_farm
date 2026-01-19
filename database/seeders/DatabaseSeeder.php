<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RolePermissionSeeder::class,
            FarmSeeder::class,
            PositionDepartmentSeeder::class,
            StaffSeeder::class,
            CurrencySeeder::class,
            InventoryItemSeeder::class,
            AnimalSeeder::class,
            AnimalHealthRecordSeeder::class,
            BreedingRecordSeeder::class,
            ProductionRecordSeeder::class,
            WeightRecordSeeder::class,
            CropSeeder::class,
            CropPlantingSeeder::class,
            SoilHealthRecordSeeder::class,
            PestDiseaseRecordSeeder::class,
            YieldRecordSeeder::class,
            BudgetSeeder::class,
            SupplierSeeder::class,
            SupplierContractSeeder::class,
            CustomerSeeder::class,
            FuelRecordSeeder::class,
        ]);
    }
}
