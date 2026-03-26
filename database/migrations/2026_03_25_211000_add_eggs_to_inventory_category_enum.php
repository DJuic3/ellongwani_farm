<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE inventory_items MODIFY category ENUM('feed','fertilizer','seed','pesticide','equipment','supplies','eggs','other') NOT NULL DEFAULT 'other'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE inventory_items MODIFY category ENUM('feed','fertilizer','seed','pesticide','equipment','supplies','other') NOT NULL DEFAULT 'other'");
    }
};

