<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exit_clearances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('staff_id')->constrained()->onDelete('cascade');
            $table->date('exit_date');
            $table->enum('exit_type', ['resignation', 'termination', 'retirement', 'end_of_contract', 'other'])->default('resignation');
            $table->text('reason')->nullable();
            $table->boolean('asset_returned')->default(false);
            $table->date('asset_return_date')->nullable();
            $table->boolean('documents_handed_over')->default(false);
            $table->date('documents_handover_date')->nullable();
            $table->boolean('system_access_revoked')->default(false);
            $table->date('access_revoked_date')->nullable();
            $table->boolean('final_payment_processed')->default(false);
            $table->date('final_payment_date')->nullable();
            $table->boolean('exit_interview_completed')->default(false);
            $table->date('exit_interview_date')->nullable();
            $table->text('exit_interview_notes')->nullable();
            $table->enum('status', ['initiated', 'in_progress', 'completed', 'cancelled'])->default('initiated');
            $table->foreignId('initiated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('cleared_by')->nullable()->constrained('users')->onDelete('set null');
            $table->date('clearance_completion_date')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'staff_id', 'status', 'exit_date'], 'exit_clearances_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exit_clearances');
    }
};
