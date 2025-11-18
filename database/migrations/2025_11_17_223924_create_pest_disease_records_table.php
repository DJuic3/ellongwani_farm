<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pest_disease_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('crop_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('location');
            $table->date('record_date');
            $table->enum('type', ['pest', 'disease', 'weed'])->default('pest');
            $table->string('name'); // Pest or disease name
            $table->enum('severity', ['low', 'medium', 'high', 'critical'])->default('low');
            $table->decimal('affected_area', 10, 2)->nullable();
            $table->string('area_unit', 20)->default('hectares');
            $table->text('symptoms')->nullable();
            $table->text('treatment')->nullable();
            $table->text('pesticide_used')->nullable();
            $table->decimal('pesticide_quantity', 10, 2)->nullable();
            $table->string('pesticide_unit', 20)->default('liters');
            $table->date('treatment_date')->nullable();
            $table->enum('status', ['detected', 'treated', 'resolved', 'ongoing'])->default('detected');
            $table->text('notes')->nullable();
            $table->json('images')->nullable(); // File paths
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->index(['farm_id', 'crop_id', 'record_date', 'type'], 'pest_disease_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pest_disease_records');
    }
};
