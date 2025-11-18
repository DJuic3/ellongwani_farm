<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('irrigation_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('crop_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('location');
            $table->date('irrigation_date');
            $table->time('irrigation_time')->nullable();
            $table->enum('irrigation_method', ['sprinkler', 'drip', 'flood', 'manual', 'automated'])->default('sprinkler');
            $table->decimal('water_amount', 10, 2);
            $table->string('water_unit', 20)->default('liters');
            $table->decimal('duration_minutes', 10, 2)->nullable();
            $table->enum('irrigation_status', ['scheduled', 'completed', 'skipped', 'failed'])->default('completed');
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->index(['farm_id', 'crop_id', 'irrigation_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('irrigation_records');
    }
};
