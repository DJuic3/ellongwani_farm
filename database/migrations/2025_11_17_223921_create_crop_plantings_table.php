<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('crop_plantings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('crop_id')->constrained()->onDelete('cascade');
            $table->date('planting_date');
            $table->date('expected_harvest_date')->nullable();
            $table->date('actual_harvest_date')->nullable();
            $table->decimal('seed_quantity', 10, 2)->nullable();
            $table->string('seed_unit', 20)->default('kg');
            $table->string('seed_variety')->nullable();
            $table->text('planting_method')->nullable(); // Direct seeding, transplanting, etc.
            $table->decimal('spacing', 10, 2)->nullable(); // Row spacing
            $table->string('spacing_unit', 20)->default('cm');
            $table->text('notes')->nullable();
            $table->foreignId('planted_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->index(['farm_id', 'crop_id', 'planting_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('crop_plantings');
    }
};
