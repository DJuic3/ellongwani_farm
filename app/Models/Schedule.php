<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Schedule extends Model
{
    protected $fillable = [
        'farm_id',
        'title',
        'description',
        'schedule_type',
        'frequency',
        'frequency_details',
        'scheduled_time',
        'start_date',
        'end_date',
        'is_recurring',
        'status',
        'assigned_to',
        'notes',
        'last_reminder_sent_at',
        'next_reminder_at',
        'reminder_hours_before',
        'notification_sent_at',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'is_recurring' => 'boolean',
        'frequency_details' => 'array',
        'last_reminder_sent_at' => 'datetime',
        'next_reminder_at' => 'datetime',
        'reminder_hours_before' => 'integer',
        'notification_sent_at' => 'datetime',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }
}
