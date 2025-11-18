<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('production_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('animal_id')->constrained()->onDelete('cascade');
            $table->date('record_date');
            $table->enum('production_type', ['milk', 'eggs', 'meat', 'wool', 'honey', 'other'])->default('milk');
            $table->decimal('quantity', 10, 2);
            $table->string('unit', 20)->default('liters'); // liters, kg, pieces, etc.
            $table->enum('quality_grade', ['excellent', 'good', 'fair', 'poor'])->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->index(['farm_id', 'animal_id', 'record_date', 'production_type'], 'prod_records_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('production_records');
    }
};
