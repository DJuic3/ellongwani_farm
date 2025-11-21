<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('schedules', function (Blueprint $table) {
            $table->timestamp('last_reminder_sent_at')->nullable()->after('notes');
            $table->timestamp('next_reminder_at')->nullable()->after('last_reminder_sent_at');
            $table->integer('reminder_hours_before')->default(24)->after('next_reminder_at'); // Default 24 hours before
        });
    }

    public function down(): void
    {
        Schema::table('schedules', function (Blueprint $table) {
            $table->dropColumn(['last_reminder_sent_at', 'next_reminder_at', 'reminder_hours_before']);
        });
    }
};
