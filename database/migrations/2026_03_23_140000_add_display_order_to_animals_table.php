<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('animals', 'display_order')) {
            Schema::table('animals', function (Blueprint $table) {
                $table->unsignedInteger('display_order')->nullable()->after('quantity');
            });
        }

        $animals = DB::table('animals')
            ->orderBy('farm_id')
            ->orderBy('id')
            ->select('id', 'farm_id')
            ->get();

        $farmCounters = [];
        foreach ($animals as $animal) {
            $farmId = (int) $animal->farm_id;
            $farmCounters[$farmId] = ($farmCounters[$farmId] ?? 0) + 1;

            DB::table('animals')
                ->where('id', $animal->id)
                ->update(['display_order' => $farmCounters[$farmId]]);
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('animals', 'display_order')) {
            Schema::table('animals', function (Blueprint $table) {
                $table->dropColumn('display_order');
            });
        }
    }
};

