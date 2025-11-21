<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employee_loans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('staff_id')->constrained()->onDelete('cascade');
            $table->string('loan_number')->unique();
            $table->decimal('loan_amount', 10, 2);
            $table->decimal('interest_rate', 5, 2)->default(0);
            $table->integer('repayment_period_months');
            $table->decimal('monthly_payment', 10, 2)->nullable();
            $table->text('loan_purpose');
            $table->enum('status', ['pending', 'approved', 'active', 'paid', 'defaulted', 'cancelled'])->default('pending');
            $table->date('application_date');
            $table->date('approval_date')->nullable();
            $table->date('disbursement_date')->nullable();
            $table->date('first_payment_date')->nullable();
            $table->date('last_payment_date')->nullable();
            $table->decimal('total_paid', 10, 2)->default(0);
            $table->decimal('remaining_balance', 10, 2)->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->onDelete('set null');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'staff_id', 'status'], 'emp_loans_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employee_loans');
    }
};
