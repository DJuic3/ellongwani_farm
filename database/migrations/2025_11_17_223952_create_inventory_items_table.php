<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->enum('category', ['feed', 'fertilizer', 'seed', 'pesticide', 'equipment', 'supplies', 'other'])->default('other');
            $table->string('unit', 20)->default('kg'); // kg, liters, pieces, etc.
            $table->decimal('quantity', 10, 2)->default(0);
            $table->decimal('minimum_stock_level', 10, 2)->nullable();
            $table->decimal('unit_cost', 10, 2)->nullable();
            $table->string('currency', 3)->default('USD');
            $table->string('supplier')->nullable();
            $table->string('storage_location')->nullable();
            $table->date('expiry_date')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'category']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_items');
    }
};
