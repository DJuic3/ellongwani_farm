<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('staff')) {
            Schema::create('staff', function (Blueprint $table) {
                $table->id();
                $table->foreignId('farm_id')->constrained()->onDelete('cascade');
                $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
                $table->string('employee_id')->unique();
                $table->string('first_name');
                $table->string('last_name');
                $table->string('email')->nullable();
                $table->string('phone')->nullable();
                $table->string('address')->nullable();
                $table->date('date_of_birth')->nullable();
                $table->date('hire_date');
                $table->enum('employment_type', ['full_time', 'part_time', 'contract', 'seasonal'])->default('full_time');
                $table->string('position')->nullable();
                $table->string('department')->nullable();
                $table->enum('wage_type', ['salary', 'hourly', 'piecework'])->default('hourly');
                $table->decimal('wage_amount', 10, 2)->nullable();
                $table->string('currency', 3)->default('USD');
                $table->enum('status', ['active', 'on_leave', 'terminated', 'resigned'])->default('active');
                $table->text('notes')->nullable();
                $table->timestamps();
                $table->softDeletes();
                $table->index(['farm_id', 'status', 'employment_type']);
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('staff')) {
            Schema::dropIfExists('staff');
        }
    }
};
