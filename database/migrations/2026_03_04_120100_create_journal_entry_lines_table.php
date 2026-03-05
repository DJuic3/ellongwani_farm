<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('journal_entry_lines', function (Blueprint $table) {
            $table->id();
            $table->foreignId('journal_entry_id')->constrained()->onDelete('cascade');
            $table->foreignId('financial_account_id')->constrained()->onDelete('cascade');
            $table->string('line_description')->nullable();
            $table->decimal('debit_amount', 15, 2)->default(0);
            $table->decimal('credit_amount', 15, 2)->default(0);
            $table->string('currency', 3)->default('USD');
            $table->decimal('rate_to_usd', 15, 6)->default(1);
            $table->decimal('debit_usd', 15, 2)->default(0);
            $table->decimal('credit_usd', 15, 2)->default(0);
            $table->unsignedInteger('line_order')->default(0);
            $table->timestamps();

            $table->index(['journal_entry_id', 'line_order']);
            $table->index(['financial_account_id', 'currency']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('journal_entry_lines');
    }
};
