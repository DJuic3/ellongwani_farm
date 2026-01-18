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
        Schema::create('electricity_meters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->string('meter_number')->unique();
            $table->string('name'); // e.g., "Main Building Meter"
            $table->string('location'); // Building/area where meter is located
            $table->enum('meter_type', ['main', 'sub_meter', 'solar', 'generator'])->default('main');
            $table->string('utility_provider')->nullable(); // Electricity company
            $table->string('account_number')->nullable();
            $table->enum('phase', ['single', 'three'])->default('single');
            $table->decimal('voltage', 8, 2)->nullable(); // e.g., 220V, 240V
            $table->decimal('amperage', 8, 2)->nullable();
            $table->enum('status', ['active', 'inactive', 'faulty'])->default('active');
            $table->date('installation_date')->nullable();
            $table->date('last_calibration_date')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('electricity_meters');
    }
};
