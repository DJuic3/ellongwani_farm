<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('animals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->string('animal_id')->unique(); // Auto-generated ID
            $table->string('name')->nullable();
            $table->enum('type', ['cattle', 'poultry', 'goat', 'pig', 'sheep', 'other'])->default('cattle');
            $table->string('breed')->nullable();
            $table->enum('gender', ['male', 'female', 'castrated'])->nullable();
            $table->date('date_of_birth')->nullable();
            $table->date('date_acquired')->nullable();
            $table->string('mother_id')->nullable();
            $table->string('father_id')->nullable();
            $table->string('location')->nullable(); // Pen, field, etc.
            $table->enum('status', ['active', 'sold', 'deceased', 'transferred'])->default('active');
            $table->text('notes')->nullable();
            $table->string('image_path')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'type']);
            $table->index('animal_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('animals');
    }
};
