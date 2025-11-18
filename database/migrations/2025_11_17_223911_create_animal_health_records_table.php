<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('animal_health_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('animal_id')->constrained()->onDelete('cascade');
            $table->date('record_date');
            $table->enum('health_status', ['healthy', 'sick', 'injured', 'recovering', 'quarantine'])->default('healthy');
            $table->string('condition')->nullable(); // Disease, injury name
            $table->text('symptoms')->nullable();
            $table->text('diagnosis')->nullable();
            $table->text('treatment')->nullable();
            $table->text('medication')->nullable();
            $table->decimal('medication_dosage', 10, 2)->nullable();
            $table->string('medication_unit')->nullable();
            $table->date('treatment_start_date')->nullable();
            $table->date('treatment_end_date')->nullable();
            $table->foreignId('veterinarian_id')->nullable()->constrained('users')->onDelete('set null');
            $table->decimal('cost', 15, 2)->nullable();
            $table->string('cost_currency', 3)->default('USD');
            $table->text('notes')->nullable();
            $table->json('attachments')->nullable(); // File paths
            $table->timestamps();
            $table->index(['farm_id', 'animal_id', 'record_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('animal_health_records');
    }
};
