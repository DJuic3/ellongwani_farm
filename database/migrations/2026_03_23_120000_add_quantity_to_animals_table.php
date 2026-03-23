<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('animals', 'quantity')) {
            Schema::table('animals', function (Blueprint $table) {
                $table->unsignedInteger('quantity')->default(1)->after('breed');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('animals', 'quantity')) {
            Schema::table('animals', function (Blueprint $table) {
                $table->dropColumn('quantity');
            });
        }
    }
};

