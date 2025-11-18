<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('weight_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('animal_id')->constrained()->onDelete('cascade');
            $table->date('weighing_date');
            $table->time('weighing_time')->nullable();
            $table->decimal('weight', 10, 2);
            $table->string('unit', 20)->default('kg'); // kg, lbs
            $table->enum('weighing_purpose', ['routine', 'pre_breeding', 'pre_slaughter', 'health_check', 'other'])->default('routine');
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->index(['farm_id', 'animal_id', 'weighing_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('weight_records');
    }
};
