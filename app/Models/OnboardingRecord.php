<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OnboardingRecord extends Model
{
    protected $fillable = [
        'farm_id',
        'staff_id',
        'step',
        'orientation_completed',
        'orientation_completed_at',
        'documents_completed',
        'documents_completed_at',
        'equipment_completed',
        'equipment_completed_at',
        'training_completed',
        'training_completed_at',
        'completion_completed',
        'completion_completed_at',
        'completion_date',
        'status',
        'notes',
        'assigned_to',
    ];

    protected $casts = [
        'orientation_completed' => 'boolean',
        'orientation_completed_at' => 'date',
        'documents_completed' => 'boolean',
        'documents_completed_at' => 'date',
        'equipment_completed' => 'boolean',
        'equipment_completed_at' => 'date',
        'training_completed' => 'boolean',
        'training_completed_at' => 'date',
        'completion_completed' => 'boolean',
        'completion_completed_at' => 'date',
        'completion_date' => 'date',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }
}
