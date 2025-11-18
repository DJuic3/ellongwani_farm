<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SensorReading extends Model
{
    protected $fillable = [
        'farm_id',
        'sensor_id',
        'reading_timestamp',
        'value',
        'unit',
        'additional_data',
        'status',
    ];

    protected $casts = [
        'reading_timestamp' => 'datetime',
        'value' => 'decimal:4',
        'additional_data' => 'array',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function sensor(): BelongsTo
    {
        return $this->belongsTo(IoTSensor::class, 'sensor_id');
    }
}
