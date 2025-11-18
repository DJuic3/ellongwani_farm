<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('market_trackers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->string('product_name'); // Crop or livestock product
            $table->enum('product_type', ['crop', 'livestock', 'dairy', 'poultry', 'other'])->default('crop');
            $table->date('tracking_date');
            $table->decimal('market_price', 15, 2);
            $table->string('currency', 3)->default('USD');
            $table->enum('sales_channel', ['wholesale', 'retail', 'export', 'local_market', 'online', 'direct'])->default('wholesale');
            $table->string('location')->nullable(); // Market location
            $table->string('unit', 20)->default('kg');
            $table->decimal('demand_level', 5, 2)->nullable(); // 0-100 scale
            $table->text('competitor_analysis')->nullable();
            $table->text('notes')->nullable();
            $table->string('source')->nullable(); // API, manual entry
            $table->timestamps();
            $table->index(['farm_id', 'product_type', 'tracking_date', 'sales_channel'], 'market_trackers_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('market_trackers');
    }
};
