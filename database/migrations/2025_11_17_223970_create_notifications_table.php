<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('type'); // email, sms, in_app, push
            $table->string('subject')->nullable();
            $table->text('message');
            $table->enum('status', ['pending', 'sent', 'failed', 'delivered', 'read'])->default('pending');
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->json('metadata')->nullable(); // Additional notification data
            $table->foreignId('alert_id')->nullable()->constrained()->onDelete('cascade');
            $table->timestamps();
            $table->index(['farm_id', 'user_id', 'type', 'status'], 'notifications_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
