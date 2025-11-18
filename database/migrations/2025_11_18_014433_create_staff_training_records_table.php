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
        Schema::create('staff_training_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('staff_id')->constrained()->onDelete('cascade');
            $table->string('training_title');
            $table->text('description')->nullable();
            $table->enum('training_type', ['onboarding', 'safety', 'technical', 'management', 'compliance', 'certification', 'other'])->default('other');
            $table->date('training_date');
            $table->date('completion_date')->nullable();
            $table->enum('status', ['scheduled', 'in_progress', 'completed', 'cancelled', 'failed'])->default('scheduled');
            $table->string('provider')->nullable();
            $table->string('instructor')->nullable();
            $table->string('location')->nullable();
            $table->integer('duration_hours')->nullable();
            $table->decimal('cost', 10, 2)->nullable();
            $table->string('currency', 3)->default('USD');
            $table->enum('certification_required', ['yes', 'no'])->default('no');
            $table->string('certification_number')->nullable();
            $table->date('certification_expiry_date')->nullable();
            $table->text('notes')->nullable();
            $table->json('attachments')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'staff_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('staff_training_records');
    }
};
