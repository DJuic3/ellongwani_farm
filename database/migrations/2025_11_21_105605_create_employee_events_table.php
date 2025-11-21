<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employee_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('staff_id')->nullable()->constrained()->onDelete('cascade'); // null for company-wide events
            $table->enum('event_type', ['birthday', 'anniversary', 'company_event', 'celebration', 'other'])->default('birthday');
            $table->string('title');
            $table->text('description')->nullable();
            $table->date('event_date');
            $table->time('event_time')->nullable();
            $table->string('location')->nullable();
            $table->boolean('send_notification')->default(true);
            $table->boolean('notify_all_staff')->default(false);
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'staff_id', 'event_type', 'event_date'], 'emp_events_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employee_events');
    }
};
