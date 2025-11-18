<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WeatherRecord extends Model
{
    protected $fillable = [
        'farm_id',
        'record_date',
        'record_time',
        'temperature',
        'humidity',
        'precipitation',
        'wind_speed',
        'wind_direction',
        'solar_radiation',
        'pressure',
        'weather_condition',
        'notes',
        'source',
    ];

    protected $casts = [
        'record_date' => 'date',
        'temperature' => 'decimal:2',
        'humidity' => 'decimal:2',
        'precipitation' => 'decimal:2',
        'wind_speed' => 'decimal:2',
        'solar_radiation' => 'decimal:2',
        'pressure' => 'decimal:2',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }
}
