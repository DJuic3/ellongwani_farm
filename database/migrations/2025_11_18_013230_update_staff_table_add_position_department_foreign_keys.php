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
        $columnsToDrop = [];
        if (Schema::hasColumn('staff', 'position')) {
            $columnsToDrop[] = 'position';
        }
        if (Schema::hasColumn('staff', 'department')) {
            $columnsToDrop[] = 'department';
        }

        if (!empty($columnsToDrop)) {
            Schema::table('staff', function (Blueprint $table) use ($columnsToDrop) {
                $table->dropColumn($columnsToDrop);
            });
        }

        Schema::table('staff', function (Blueprint $table) {
            if (!Schema::hasColumn('staff', 'position_id')) {
                $table->foreignId('position_id')
                    ->nullable()
                    ->after('employment_type')
                    ->constrained()
                    ->onDelete('set null');
            }
            if (!Schema::hasColumn('staff', 'department_id')) {
                $table->foreignId('department_id')
                    ->nullable()
                    ->after('position_id')
                    ->constrained()
                    ->onDelete('set null');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('staff', function (Blueprint $table) {
            if (Schema::hasColumn('staff', 'position_id')) {
                $table->dropForeign(['position_id']);
                $table->dropColumn('position_id');
            }
            if (Schema::hasColumn('staff', 'department_id')) {
                $table->dropForeign(['department_id']);
                $table->dropColumn('department_id');
            }
        });

        Schema::table('staff', function (Blueprint $table) {
            if (!Schema::hasColumn('staff', 'position')) {
                $table->string('position')->nullable()->after('employment_type');
            }
            if (!Schema::hasColumn('staff', 'department')) {
                $table->string('department')->nullable()->after('position');
            }
        });
    }
};
