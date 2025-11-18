<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('equipment_maintenance', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('equipment_id')->constrained()->onDelete('cascade');
            $table->date('maintenance_date');
            $table->enum('maintenance_type', ['routine', 'repair', 'inspection', 'service'])->default('routine');
            $table->text('description');
            $table->text('work_performed')->nullable();
            $table->text('parts_replaced')->nullable();
            $table->decimal('cost', 15, 2)->nullable();
            $table->string('currency', 3)->default('USD');
            $table->integer('hours_worked')->nullable();
            $table->foreignId('maintained_by')->nullable()->constrained('users')->onDelete('set null');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->index(['farm_id', 'equipment_id', 'maintenance_date'], 'equip_maint_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('equipment_maintenance');
    }
};
