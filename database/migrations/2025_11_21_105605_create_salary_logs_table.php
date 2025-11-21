<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('salary_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('staff_id')->constrained()->onDelete('cascade');
            $table->decimal('base_salary', 10, 2);
            $table->decimal('previous_salary', 10, 2)->nullable();
            $table->decimal('adjustment_amount', 10, 2)->default(0);
            $table->enum('adjustment_type', ['increase', 'decrease', 'promotion', 'demotion', 'other'])->nullable();
            $table->text('adjustment_reason')->nullable();
            $table->date('effective_date');
            $table->enum('status', ['draft', 'pending_approval', 'approved', 'rejected', 'active'])->default('draft');
            $table->foreignId('approved_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('approved_at')->nullable();
            $table->string('currency', 3)->default('USD');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'staff_id', 'status', 'effective_date'], 'salary_logs_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('salary_logs');
    }
};
