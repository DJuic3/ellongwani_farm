<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('onboarding_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('staff_id')->constrained()->onDelete('cascade');
            $table->enum('step', ['orientation', 'documents', 'equipment', 'training', 'completion'])->default('orientation');
            $table->boolean('orientation_completed')->default(false);
            $table->date('orientation_completed_at')->nullable();
            $table->boolean('documents_completed')->default(false);
            $table->date('documents_completed_at')->nullable();
            $table->boolean('equipment_completed')->default(false);
            $table->date('equipment_completed_at')->nullable();
            $table->boolean('training_completed')->default(false);
            $table->date('training_completed_at')->nullable();
            $table->boolean('completion_completed')->default(false);
            $table->date('completion_completed_at')->nullable();
            $table->date('completion_date')->nullable();
            $table->enum('status', ['in_progress', 'completed', 'on_hold'])->default('in_progress');
            $table->text('notes')->nullable();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->index(['farm_id', 'staff_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('onboarding_records');
    }
};
