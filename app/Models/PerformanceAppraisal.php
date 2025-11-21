<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class PerformanceAppraisal extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'staff_id',
        'appraisal_period',
        'period_start_date',
        'period_end_date',
        'overall_rating',
        'rating_description',
        'goals_set',
        'goals_achieved',
        'strengths',
        'areas_for_improvement',
        'development_plan',
        'manager_comments',
        'employee_comments',
        'status',
        'reviewed_by',
        'review_date',
        'completion_date',
    ];

    protected $casts = [
        'period_start_date' => 'date',
        'period_end_date' => 'date',
        'review_date' => 'date',
        'completion_date' => 'date',
        'overall_rating' => 'integer',
        'goals_set' => 'integer',
        'goals_achieved' => 'integer',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
