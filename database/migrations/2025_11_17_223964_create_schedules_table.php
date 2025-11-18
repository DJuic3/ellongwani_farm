<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->text('description')->nullable();
            $table->enum('schedule_type', ['feeding', 'irrigation', 'harvesting', 'breeding', 'vaccination', 'maintenance', 'other'])->default('other');
            $table->enum('frequency', ['daily', 'weekly', 'monthly', 'custom'])->default('daily');
            $table->json('frequency_details')->nullable(); // For custom frequency
            $table->time('scheduled_time')->nullable();
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->boolean('is_recurring')->default(false);
            $table->enum('status', ['active', 'paused', 'completed', 'cancelled'])->default('active');
            $table->foreignId('assigned_to')->nullable()->constrained('users')->onDelete('set null');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->index(['farm_id', 'schedule_type', 'status', 'start_date'], 'schedules_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('schedules');
    }
};
