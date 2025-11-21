<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('employee_audit_logs')) {
            Schema::create('employee_audit_logs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('farm_id')->constrained()->onDelete('cascade');
                $table->foreignId('staff_id')->constrained()->onDelete('cascade');
                $table->string('model_type'); // e.g., 'staff', 'salary_log', 'leave_record'
                $table->unsignedBigInteger('model_id');
                $table->string('action'); // 'created', 'updated', 'deleted'
                $table->string('field_name')->nullable();
                $table->text('old_value')->nullable();
                $table->text('new_value')->nullable();
                $table->text('description')->nullable();
                $table->foreignId('changed_by')->nullable()->constrained('users')->onDelete('set null');
                $table->string('ip_address')->nullable();
                $table->text('user_agent')->nullable();
                $table->timestamps();
            });
        }

        // Add index separately if it doesn't exist
        $connection = Schema::getConnection();
        $indexName = 'emp_audit_logs_idx';
        $tableName = 'employee_audit_logs';
        
        $indexExists = false;
        try {
            $indexes = $connection->select("SHOW INDEXES FROM `{$tableName}` WHERE Key_name = ?", [$indexName]);
            $indexExists = count($indexes) > 0;
        } catch (\Exception $e) {
            // Table might not exist or other error, assume index doesn't exist
            $indexExists = false;
        }

        if (!$indexExists) {
            Schema::table('employee_audit_logs', function (Blueprint $table) use ($indexName) {
                $table->index(['farm_id', 'staff_id', 'model_type', 'model_id', 'action', 'created_at'], $indexName);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('employee_audit_logs');
    }
};
