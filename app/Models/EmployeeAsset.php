<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class EmployeeAsset extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'staff_id',
        'asset_name',
        'description',
        'serial_number',
        'asset_type',
        'assignment_date',
        'return_date',
        'condition',
        'status',
        'notes',
        'assigned_by',
        'returned_to',
    ];

    protected $casts = [
        'assignment_date' => 'date',
        'return_date' => 'date',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function assignedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_by');
    }

    public function returnedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'returned_to');
    }
}
