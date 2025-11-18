<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('financial_account_id')->nullable()->constrained()->onDelete('set null');
            $table->date('transaction_date');
            $table->enum('type', ['income', 'expense', 'transfer'])->default('expense');
            $table->enum('category', [
                'feed', 'fertilizer', 'labor', 'equipment', 'veterinary', 'seeds', 
                'utilities', 'rent', 'insurance', 'taxes', 'sales', 'other'
            ])->default('other');
            $table->string('description');
            $table->decimal('amount', 15, 2);
            $table->string('currency', 3)->default('USD');
            $table->enum('payment_method', ['cash', 'check', 'card', 'bank_transfer', 'mobile_money', 'other'])->nullable();
            $table->string('reference_number')->nullable();
            // Note: supplier_id, customer_id, staff_id foreign keys will be added after those tables are created
            $table->unsignedBigInteger('supplier_id')->nullable();
            $table->unsignedBigInteger('customer_id')->nullable();
            $table->unsignedBigInteger('staff_id')->nullable();
            $table->text('notes')->nullable();
            $table->json('attachments')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->index(['farm_id', 'transaction_date', 'type', 'category'], 'transactions_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
