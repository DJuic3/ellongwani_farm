<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('production_records', function (Blueprint $table) {
            $table->decimal('opening_stock', 10, 2)->nullable()->after('laying_percentage');
            $table->decimal('mortality', 10, 2)->nullable()->after('opening_stock');
            $table->decimal('closing_balance', 10, 2)->nullable()->after('mortality');
            $table->text('remarks')->nullable()->after('closing_balance');
        });
    }

    public function down(): void
    {
        Schema::table('production_records', function (Blueprint $table) {
            $table->dropColumn(['opening_stock', 'mortality', 'closing_balance', 'remarks']);
        });
    }
};
