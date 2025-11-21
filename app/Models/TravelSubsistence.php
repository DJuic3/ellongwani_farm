<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class TravelSubsistence extends Model
{
    use SoftDeletes;

    protected $table = 'travel_subsistence';

    protected $fillable = [
        'farm_id',
        'staff_id',
        'type',
        'destination',
        'purpose',
        'start_date',
        'end_date',
        'number_of_days',
        'daily_rate',
        'total_amount',
        'currency',
        'status',
        'request_date',
        'approval_date',
        'payment_date',
        'approved_by',
        'notes',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'request_date' => 'date',
        'approval_date' => 'date',
        'payment_date' => 'date',
        'number_of_days' => 'integer',
        'daily_rate' => 'decimal:2',
        'total_amount' => 'decimal:2',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
