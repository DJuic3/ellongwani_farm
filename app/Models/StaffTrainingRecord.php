<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StaffTrainingRecord extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'staff_id',
        'training_title',
        'description',
        'training_type',
        'training_date',
        'completion_date',
        'status',
        'provider',
        'instructor',
        'location',
        'duration_hours',
        'cost',
        'currency',
        'certification_required',
        'certification_number',
        'certification_expiry_date',
        'notes',
        'attachments',
        'recorded_by',
    ];

    protected $casts = [
        'training_date' => 'date',
        'completion_date' => 'date',
        'certification_expiry_date' => 'date',
        'cost' => 'decimal:2',
        'attachments' => 'array',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
