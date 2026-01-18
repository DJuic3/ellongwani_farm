<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ElectricityMeter extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'meter_number',
        'name',
        'location',
        'meter_type',
        'utility_provider',
        'account_number',
        'phase',
        'voltage',
        'amperage',
        'status',
        'installation_date',
        'last_calibration_date',
        'notes',
    ];

    protected $casts = [
        'voltage' => 'decimal:2',
        'amperage' => 'decimal:2',
        'installation_date' => 'date',
        'last_calibration_date' => 'date',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function readings(): HasMany
    {
        return $this->hasMany(ElectricityReading::class);
    }
}
