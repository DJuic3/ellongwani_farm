<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('alerts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->text('message');
            $table->enum('alert_type', ['health', 'weather', 'soil', 'irrigation', 'inventory', 'equipment', 'financial', 'task', 'other'])->default('other');
            $table->enum('severity', ['info', 'warning', 'critical'])->default('warning');
            $table->enum('status', ['active', 'acknowledged', 'resolved', 'dismissed'])->default('active');
            $table->morphs('alertable'); // Polymorphic relation to animal, crop, equipment, etc.
            $table->foreignId('triggered_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('acknowledged_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('acknowledged_at')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->json('alert_rules')->nullable(); // Rules that triggered this alert
            $table->text('resolution_notes')->nullable();
            $table->timestamps();
            $table->index(['farm_id', 'alert_type', 'severity', 'status'], 'alerts_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('alerts');
    }
};
