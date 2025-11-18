<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('breeding_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('female_animal_id')->constrained('animals')->onDelete('cascade');
            $table->foreignId('male_animal_id')->nullable()->constrained('animals')->onDelete('set null');
            $table->date('breeding_date');
            $table->enum('breeding_method', ['natural', 'artificial_insemination', 'embryo_transfer'])->default('natural');
            $table->date('expected_due_date')->nullable();
            $table->date('actual_due_date')->nullable();
            $table->enum('pregnancy_status', ['pregnant', 'not_pregnant', 'aborted', 'unknown'])->nullable();
            $table->date('pregnancy_check_date')->nullable();
            $table->integer('offspring_count')->default(0);
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->index(['farm_id', 'female_animal_id', 'breeding_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('breeding_records');
    }
};
