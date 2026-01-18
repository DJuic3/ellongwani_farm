<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FuelRecord extends Model
{
    protected $fillable = [
        'farm_id',
        'vehicle_id',
        'route_id',
        'shipment_id',
        'refuel_date',
        'refuel_time',
        'fuel_station',
        'quantity',
        'unit',
        'price_per_unit',
        'total_cost',
        'odometer_reading',
        'currency',
        'receipt_number',
        'notes',
        'recorded_by',
    ];

    protected $casts = [
        'refuel_date' => 'date',
        'refuel_time' => 'datetime',
        'quantity' => 'decimal:2',
        'price_per_unit' => 'decimal:2',
        'total_cost' => 'decimal:2',
        'odometer_reading' => 'integer',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function route(): BelongsTo
    {
        return $this->belongsTo(Route::class);
    }

    public function shipment(): BelongsTo
    {
        return $this->belongsTo(Shipment::class);
    }

    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
