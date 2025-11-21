<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('travel_subsistence', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('staff_id')->constrained()->onDelete('cascade');
            $table->enum('type', ['travel', 'subsistence'])->default('travel');
            $table->string('destination')->nullable();
            $table->text('purpose');
            $table->date('start_date');
            $table->date('end_date');
            $table->integer('number_of_days')->nullable();
            $table->decimal('daily_rate', 10, 2)->nullable();
            $table->decimal('total_amount', 10, 2);
            $table->string('currency', 3)->default('USD');
            $table->enum('status', ['pending', 'approved', 'rejected', 'paid', 'cancelled'])->default('pending');
            $table->date('request_date');
            $table->date('approval_date')->nullable();
            $table->date('payment_date')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->onDelete('set null');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'staff_id', 'type', 'status'], 'travel_subsistence_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('travel_subsistence');
    }
};
