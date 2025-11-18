<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('soil_health_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('crop_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('location'); // Field location
            $table->date('record_date');
            $table->decimal('ph_level', 4, 2)->nullable();
            $table->decimal('nitrogen', 10, 2)->nullable(); // ppm
            $table->decimal('phosphorus', 10, 2)->nullable(); // ppm
            $table->decimal('potassium', 10, 2)->nullable(); // ppm
            $table->decimal('organic_matter', 5, 2)->nullable(); // percentage
            $table->decimal('moisture_content', 5, 2)->nullable(); // percentage
            $table->text('nutrient_analysis')->nullable(); // JSON for additional nutrients
            $table->text('fertilizer_applied')->nullable();
            $table->decimal('fertilizer_quantity', 10, 2)->nullable();
            $table->string('fertilizer_unit', 20)->default('kg');
            $table->date('fertilizer_date')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->index(['farm_id', 'crop_id', 'record_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('soil_health_records');
    }
};
