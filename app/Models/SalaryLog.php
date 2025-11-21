<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SalaryLog extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'staff_id',
        'base_salary',
        'previous_salary',
        'adjustment_amount',
        'adjustment_type',
        'adjustment_reason',
        'effective_date',
        'status',
        'approved_by',
        'approved_at',
        'currency',
        'notes',
    ];

    protected $casts = [
        'base_salary' => 'decimal:2',
        'previous_salary' => 'decimal:2',
        'adjustment_amount' => 'decimal:2',
        'effective_date' => 'date',
        'approved_at' => 'datetime',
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
