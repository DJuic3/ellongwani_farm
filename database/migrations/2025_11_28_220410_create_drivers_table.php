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
        Schema::create('drivers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null'); // Link to staff/user
            $table->string('driver_number')->unique(); // Auto-generated: DRV-000001
            $table->string('first_name');
            $table->string('last_name');
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->string('license_number')->unique();
            $table->enum('license_type', ['learner', 'provisional', 'full', 'commercial', 'heavy_vehicle'])->default('full');
            $table->date('license_expiry');
            $table->date('date_of_birth')->nullable();
            $table->text('address')->nullable();
            $table->json('certifications')->nullable(); // Additional certifications
            $table->enum('status', ['active', 'suspended', 'inactive'])->default('active');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('drivers');
    }
};
