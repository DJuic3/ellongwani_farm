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
        Schema::create('vehicle_maintenance', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('vehicle_id')->constrained()->onDelete('cascade');
            $table->string('maintenance_number')->unique(); // Auto-generated: MAINT-000001
            $table->enum('type', ['service', 'repair', 'inspection', 'tire_replacement', 'battery_replacement', 'other'])->default('service');
            $table->string('title');
            $table->text('description')->nullable();
            $table->date('scheduled_date')->nullable();
            $table->date('completed_date')->nullable();
            $table->integer('odometer_reading')->nullable();
            $table->enum('status', ['scheduled', 'in_progress', 'completed', 'cancelled'])->default('scheduled');
            $table->decimal('cost', 15, 2)->default(0);
            $table->string('currency', 3)->default('USD');
            $table->string('service_provider')->nullable(); // Garage/mechanic name
            $table->text('parts_used')->nullable(); // List of parts replaced
            $table->text('notes')->nullable();
            $table->date('next_service_due')->nullable();
            $table->integer('next_service_odometer')->nullable();
            $table->foreignId('performed_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'vehicle_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vehicle_maintenance');
    }
};
