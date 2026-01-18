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
        Schema::create('fuel_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('vehicle_id')->constrained()->onDelete('cascade');
            $table->foreignId('route_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('shipment_id')->nullable()->constrained()->onDelete('set null');
            $table->date('refuel_date');
            $table->time('refuel_time')->nullable();
            $table->string('fuel_station')->nullable();
            $table->decimal('quantity', 10, 2); // Liters or gallons
            $table->string('unit', 10)->default('liters');
            $table->decimal('price_per_unit', 10, 2);
            $table->decimal('total_cost', 15, 2);
            $table->integer('odometer_reading'); // Mileage at refuel
            $table->string('currency', 3)->default('USD');
            $table->string('receipt_number')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->index(['farm_id', 'vehicle_id', 'refuel_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fuel_records');
    }
};
