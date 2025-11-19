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
        if (!Schema::hasColumn('users', 'current_farm_id')) {
            Schema::table('users', function (Blueprint $table) {
                $table->foreignId('current_farm_id')
                    ->nullable()
                    ->after('id')
                    ->constrained('farms')
                    ->onDelete('set null');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('users', 'current_farm_id')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropForeign(['current_farm_id']);
                $table->dropColumn('current_farm_id');
            });
        }
    }
};
