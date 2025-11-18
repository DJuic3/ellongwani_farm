<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('budgets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('description')->nullable();
            $table->year('fiscal_year');
            $table->enum('period', ['monthly', 'quarterly', 'yearly'])->default('yearly');
            $table->decimal('total_budget', 15, 2);
            $table->decimal('spent_amount', 15, 2)->default(0);
            $table->string('currency', 3)->default('USD');
            $table->json('category_budgets')->nullable(); // Budget breakdown by category
            $table->date('start_date');
            $table->date('end_date');
            $table->enum('status', ['draft', 'active', 'completed', 'cancelled'])->default('draft');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->index(['farm_id', 'fiscal_year', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('budgets');
    }
};
