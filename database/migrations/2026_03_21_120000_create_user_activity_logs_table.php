<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('farm_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action', 120)->nullable();
            $table->string('method', 10);
            $table->string('path');
            $table->string('route_name')->nullable();
            $table->unsignedSmallInteger('status_code');
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->json('request_data')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at'], 'ual_user_created_idx');
            $table->index(['farm_id', 'created_at'], 'ual_farm_created_idx');
            $table->index(['route_name', 'created_at'], 'ual_route_created_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_activity_logs');
    }
};

