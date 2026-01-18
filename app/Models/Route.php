<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Route extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'route_number',
        'name',
        'origin_address',
        'destination_address',
        'waypoints',
        'distance_km',
        'estimated_time_minutes',
        'estimated_fuel_cost',
        'status',
        'scheduled_date',
        'actual_date',
        'vehicle_id',
        'driver_id',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'waypoints' => 'array',
        'distance_km' => 'decimal:2',
        'estimated_time_minutes' => 'integer',
        'estimated_fuel_cost' => 'decimal:2',
        'scheduled_date' => 'date',
        'actual_date' => 'date',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function driver(): BelongsTo
    {
        return $this->belongsTo(Driver::class);
    }

    public function shipments(): HasMany
    {
        return $this->hasMany(Shipment::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
