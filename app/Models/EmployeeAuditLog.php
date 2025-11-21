<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class EmployeeAuditLog extends Model
{
    protected $fillable = [
        'farm_id',
        'staff_id',
        'model_type',
        'model_id',
        'action',
        'field_name',
        'old_value',
        'new_value',
        'description',
        'changed_by',
        'ip_address',
        'user_agent',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function changer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }

    public function model(): MorphTo
    {
        return $this->morphTo();
    }
}
