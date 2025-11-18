<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('iot_sensors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->string('sensor_id')->unique();
            $table->string('name');
            $table->enum('sensor_type', ['temperature', 'humidity', 'soil_moisture', 'water_level', 'ph', 'light', 'pressure', 'other'])->default('temperature');
            $table->string('location')->nullable();
            $table->string('api_endpoint')->nullable();
            $table->string('api_key')->nullable();
            $table->enum('status', ['active', 'inactive', 'maintenance', 'error'])->default('active');
            $table->integer('reading_interval_minutes')->default(60);
            $table->json('configuration')->nullable(); // Sensor-specific settings
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'sensor_type', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('iot_sensors');
    }
};
