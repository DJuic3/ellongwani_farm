<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('performance_appraisals')) {
            Schema::create('performance_appraisals', function (Blueprint $table) {
                $table->id();
                $table->foreignId('farm_id')->constrained()->onDelete('cascade');
                $table->foreignId('staff_id')->constrained()->onDelete('cascade');
                $table->string('appraisal_period');
                $table->date('period_start_date');
                $table->date('period_end_date');
                $table->integer('overall_rating')->nullable(); // 1-5 scale
                $table->enum('rating_description', ['excellent', 'good', 'satisfactory', 'needs_improvement', 'unsatisfactory'])->nullable();
                $table->integer('goals_set')->default(0);
                $table->integer('goals_achieved')->default(0);
                $table->text('strengths')->nullable();
                $table->text('areas_for_improvement')->nullable();
                $table->text('development_plan')->nullable();
                $table->text('manager_comments')->nullable();
                $table->text('employee_comments')->nullable();
                $table->enum('status', ['draft', 'in_progress', 'completed', 'approved', 'cancelled'])->default('draft');
                $table->foreignId('reviewed_by')->nullable()->constrained('users')->onDelete('set null');
                $table->date('review_date')->nullable();
                $table->date('completion_date')->nullable();
                $table->timestamps();
                $table->softDeletes();
            });
        }

        // Add index separately if it doesn't exist
        $connection = Schema::getConnection();
        $indexName = 'perf_appraisals_idx';
        $tableName = 'performance_appraisals';
        
        $indexExists = false;
        try {
            $indexes = $connection->select("SHOW INDEXES FROM `{$tableName}` WHERE Key_name = ?", [$indexName]);
            $indexExists = count($indexes) > 0;
        } catch (\Exception $e) {
            $indexExists = false;
        }

        if (!$indexExists) {
            Schema::table('performance_appraisals', function (Blueprint $table) use ($indexName) {
                $table->index(['farm_id', 'staff_id', 'status', 'period_start_date'], $indexName);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('performance_appraisals');
    }
};
