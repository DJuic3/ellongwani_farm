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
        Schema::create('routes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->string('route_number')->unique(); // Auto-generated: ROUTE-000001
            $table->string('name'); // e.g., "Harare to Bulawayo"
            $table->text('origin_address');
            $table->text('destination_address');
            $table->json('waypoints')->nullable(); // Intermediate stops
            $table->decimal('distance_km', 10, 2)->nullable();
            $table->integer('estimated_time_minutes')->nullable();
            $table->decimal('estimated_fuel_cost', 10, 2)->nullable();
            $table->enum('status', ['planned', 'active', 'completed', 'cancelled'])->default('planned');
            $table->date('scheduled_date')->nullable();
            $table->date('actual_date')->nullable();
            $table->foreignId('vehicle_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('driver_id')->nullable()->constrained()->onDelete('set null');
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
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
        Schema::dropIfExists('routes');
    }
};
