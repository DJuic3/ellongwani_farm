<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class EmployeeEvent extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'staff_id',
        'event_type',
        'title',
        'description',
        'event_date',
        'event_time',
        'location',
        'send_notification',
        'notify_all_staff',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'event_date' => 'date',
        'event_time' => 'datetime',
        'send_notification' => 'boolean',
        'notify_all_staff' => 'boolean',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
