<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('production_records', function (Blueprint $table) {
            $table->decimal('total_eggs_collected', 10, 2)->nullable()->after('unit');
            $table->decimal('breakages', 10, 2)->nullable()->after('total_eggs_collected');
            $table->decimal('production', 10, 2)->nullable()->after('breakages');
            $table->decimal('laying_percentage', 5, 2)->nullable()->after('production');
        });
    }

    public function down(): void
    {
        Schema::table('production_records', function (Blueprint $table) {
            $table->dropColumn([
                'total_eggs_collected',
                'breakages',
                'production',
                'laying_percentage',
            ]);
        });
    }
};

