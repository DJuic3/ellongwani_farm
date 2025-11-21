<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('company_policies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('farm_id')->constrained()->onDelete('cascade');
            $table->string('title');
            $table->text('description')->nullable();
            $table->text('content');
            $table->enum('category', ['hr', 'safety', 'code_of_conduct', 'it', 'financial', 'other'])->default('hr');
            $table->enum('status', ['draft', 'active', 'archived'])->default('draft');
            $table->date('effective_date')->nullable();
            $table->date('expiry_date')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('approved_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('approved_at')->nullable();
            $table->integer('version')->default(1);
            $table->timestamps();
            $table->softDeletes();
            $table->index(['farm_id', 'status', 'category']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('company_policies');
    }
};
