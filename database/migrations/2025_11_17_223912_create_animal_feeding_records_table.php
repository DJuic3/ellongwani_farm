<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('animal_feeding_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('animal_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('feeding_group')->nullable(); // For group feeding
            $table->date('feeding_date');
            $table->time('feeding_time')->nullable();
            $table->string('feed_type'); // Hay, grain, pellets, etc.
            $table->decimal('quantity', 10, 2);
            $table->string('unit', 20)->default('kg'); // kg, lbs, etc.
            $table->text('supplements')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->index(['farm_id', 'animal_id', 'feeding_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('animal_feeding_records');
    }
};
