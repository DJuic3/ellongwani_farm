<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('weather_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->date('record_date');
            $table->time('record_time')->nullable();
            $table->decimal('temperature', 5, 2)->nullable(); // Celsius
            $table->decimal('humidity', 5, 2)->nullable(); // Percentage
            $table->decimal('precipitation', 8, 2)->nullable(); // mm
            $table->decimal('wind_speed', 6, 2)->nullable(); // km/h
            $table->string('wind_direction', 10)->nullable();
            $table->decimal('solar_radiation', 8, 2)->nullable(); // W/m²
            $table->decimal('pressure', 7, 2)->nullable(); // hPa
            $table->enum('weather_condition', ['sunny', 'cloudy', 'rainy', 'stormy', 'foggy', 'snowy'])->nullable();
            $table->text('notes')->nullable();
            $table->string('source')->nullable(); // API, manual, sensor
            $table->timestamps();
            $table->index(['farm_id', 'record_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('weather_records');
    }
};
