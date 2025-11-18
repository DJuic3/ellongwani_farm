<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sensor_readings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('sensor_id')->constrained('iot_sensors')->onDelete('cascade');
            $table->timestamp('reading_timestamp');
            $table->decimal('value', 10, 4);
            $table->string('unit', 20)->nullable();
            $table->json('additional_data')->nullable(); // Additional sensor data
            $table->enum('status', ['normal', 'warning', 'critical'])->default('normal');
            $table->timestamps();
            $table->index(['farm_id', 'sensor_id', 'reading_timestamp']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sensor_readings');
    }
};
