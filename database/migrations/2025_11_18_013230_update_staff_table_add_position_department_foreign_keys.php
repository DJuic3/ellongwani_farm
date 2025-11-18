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
        Schema::table('staff', function (Blueprint $table) {
            // Drop old columns
            $table->dropColumn(['position', 'department']);
        });

        Schema::table('staff', function (Blueprint $table) {
            // Add new foreign key columns
            $table->foreignId('position_id')->nullable()->after('employment_type')->constrained()->onDelete('set null');
            $table->foreignId('department_id')->nullable()->after('position_id')->constrained()->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('staff', function (Blueprint $table) {
            $table->dropForeign(['position_id']);
            $table->dropForeign(['department_id']);
            $table->dropColumn(['position_id', 'department_id']);
        });

        Schema::table('staff', function (Blueprint $table) {
            $table->string('position')->nullable()->after('employment_type');
            $table->string('department')->nullable()->after('position');
        });
    }
};
