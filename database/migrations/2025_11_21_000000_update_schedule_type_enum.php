<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE schedules MODIFY schedule_type ENUM('feeding','irrigation','harvesting','breeding','vaccination','maintenance','task','other') DEFAULT 'other'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE schedules MODIFY schedule_type ENUM('feeding','irrigation','harvesting','breeding','vaccination','maintenance','other') DEFAULT 'other'");
    }
};

