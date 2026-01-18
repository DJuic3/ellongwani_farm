<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->string('vehicle_number')->unique(); // Auto-generated: VEH-000001
            $table->string('name'); // e.g., "Delivery Truck 1"
            $table->enum('type', ['truck', 'van', 'trailer', 'tractor', 'car', 'motorcycle', 'other'])->default('truck');
            $table->string('make')->nullable(); // e.g., "Toyota"
            $table->string('model')->nullable(); // e.g., "Hiace"
            $table->year('year')->nullable();
            $table->string('vin')->nullable()->unique(); // Vehicle Identification Number
            $table->string('license_plate')->nullable();
            $table->date('registration_expiry')->nullable();
            $table->string('insurance_policy_number')->nullable();
            $table->date('insurance_expiry')->nullable();
            $table->enum('fuel_type', ['petrol', 'diesel', 'electric', 'hybrid', 'lpg', 'other'])->default('diesel');
            $table->decimal('fuel_capacity', 8, 2)->nullable(); // Liters or gallons
            $table->decimal('load_capacity', 10, 2)->nullable(); // kg or tons
            $table->string('load_capacity_unit', 10)->default('kg');
            $table->integer('odometer_reading')->default(0); // Current mileage
            $table->enum('status', ['active', 'maintenance', 'retired', 'sold'])->default('active');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vehicles');
    }
};
