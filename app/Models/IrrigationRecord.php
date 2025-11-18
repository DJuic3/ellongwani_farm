<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IrrigationRecord extends Model
{
    protected $fillable = [
        'farm_id',
        'crop_id',
        'location',
        'irrigation_date',
        'irrigation_time',
        'irrigation_method',
        'water_amount',
        'water_unit',
        'duration_minutes',
        'irrigation_status',
        'notes',
        'recorded_by',
    ];

    protected $casts = [
        'irrigation_date' => 'date',
        'water_amount' => 'decimal:2',
        'duration_minutes' => 'decimal:2',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function crop(): BelongsTo
    {
        return $this->belongsTo(Crop::class);
    }

    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
