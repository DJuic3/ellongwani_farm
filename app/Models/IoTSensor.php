<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class IoTSensor extends Model
{
    use SoftDeletes;

    protected $table = 'iot_sensors';

    protected $fillable = [
        'farm_id',
        'sensor_id',
        'name',
        'sensor_type',
        'location',
        'api_endpoint',
        'api_key',
        'status',
        'reading_interval_minutes',
        'configuration',
        'notes',
    ];

    protected $casts = [
        'configuration' => 'array',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function readings(): HasMany
    {
        return $this->hasMany(SensorReading::class, 'sensor_id');
    }
}
