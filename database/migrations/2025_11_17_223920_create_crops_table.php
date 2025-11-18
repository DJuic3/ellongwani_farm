<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('crops', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->string('name'); // Crop name (e.g., "Corn", "Wheat")
            $table->string('variety')->nullable();
            $table->string('location'); // Field, greenhouse, etc.
            $table->decimal('area', 10, 2)->nullable(); // Area in hectares or acres
            $table->string('area_unit', 20)->default('hectares');
            $table->enum('status', ['planned', 'planted', 'growing', 'harvested', 'removed'])->default('planned');
            $table->text('notes')->nullable();
            $table->json('coordinates')->nullable(); // GPS coordinates for field mapping
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('crops');
    }
};
