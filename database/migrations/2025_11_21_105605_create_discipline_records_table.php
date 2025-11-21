<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('discipline_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('staff_id')->constrained()->onDelete('cascade');
            $table->date('incident_date');
            $table->text('incident_description');
            $table->text('disciplinary_action');
            $table->enum('severity', ['verbal_warning', 'written_warning', 'suspension', 'termination', 'other'])->default('verbal_warning');
            $table->text('outcome')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('action_taken_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'staff_id', 'incident_date', 'severity'], 'discipline_records_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('discipline_records');
    }
};
