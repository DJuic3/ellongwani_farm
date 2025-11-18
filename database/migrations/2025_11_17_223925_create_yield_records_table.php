<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('yield_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('crop_id')->constrained()->onDelete('cascade');
            $table->foreignId('planting_id')->nullable()->constrained('crop_plantings')->onDelete('set null');
            $table->date('harvest_date');
            $table->decimal('yield_quantity', 10, 2);
            $table->string('yield_unit', 20)->default('kg');
            $table->decimal('area_harvested', 10, 2)->nullable();
            $table->string('area_unit', 20)->default('hectares');
            $table->decimal('yield_per_area', 10, 2)->nullable(); // Calculated: yield/area
            $table->enum('quality_grade', ['excellent', 'good', 'fair', 'poor'])->nullable();
            $table->decimal('market_price', 15, 2)->nullable();
            $table->string('currency', 3)->default('USD');
            $table->text('storage_location')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('harvested_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->index(['farm_id', 'crop_id', 'harvest_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('yield_records');
    }
};
