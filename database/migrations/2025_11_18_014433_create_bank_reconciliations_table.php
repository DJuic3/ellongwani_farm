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
        Schema::create('bank_reconciliations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('financial_account_id')->constrained()->onDelete('cascade');
            $table->string('reconciliation_number')->unique();
            $table->date('statement_date');
            $table->decimal('statement_balance', 15, 2);
            $table->decimal('book_balance', 15, 2);
            $table->decimal('reconciled_balance', 15, 2)->nullable();
            $table->enum('status', ['draft', 'in_progress', 'completed', 'discrepancy'])->default('draft');
            $table->text('notes')->nullable();
            $table->json('reconciled_transactions')->nullable();
            $table->json('outstanding_deposits')->nullable();
            $table->json('outstanding_checks')->nullable();
            $table->json('bank_errors')->nullable();
            $table->json('book_errors')->nullable();
            $table->decimal('adjustment_amount', 15, 2)->default(0);
            $table->text('adjustment_reason')->nullable();
            $table->foreignId('reconciled_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('reconciled_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'financial_account_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('bank_reconciliations');
    }
};
