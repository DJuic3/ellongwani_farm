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
        Schema::table('inventory_items', function (Blueprint $table) {
            $table->string('sku')->nullable()->unique()->after('name');
            $table->string('barcode')->nullable()->unique()->after('sku');
            $table->json('images')->nullable()->after('barcode');
            $table->boolean('is_sellable')->default(true)->after('images');
            $table->decimal('retail_price', 10, 2)->nullable()->after('is_sellable');
            $table->decimal('wholesale_price', 10, 2)->nullable()->after('retail_price');
            $table->decimal('bulk_price', 10, 2)->nullable()->after('wholesale_price');
            $table->decimal('staff_price', 10, 2)->nullable()->after('bulk_price');
            $table->decimal('promotional_price', 10, 2)->nullable()->after('staff_price');
            $table->index(['farm_id', 'is_sellable', 'category']);
            $table->index('barcode');
            $table->index('sku');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('inventory_items', function (Blueprint $table) {
            $table->dropIndex(['farm_id', 'is_sellable', 'category']);
            $table->dropIndex(['barcode']);
            $table->dropIndex(['sku']);
            $table->dropColumn([
                'sku',
                'barcode',
                'images',
                'is_sellable',
                'retail_price',
                'wholesale_price',
                'bulk_price',
                'staff_price',
                'promotional_price',
            ]);
        });
    }
};
