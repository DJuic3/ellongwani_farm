<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Vehicle extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'vehicle_number',
        'name',
        'type',
        'make',
        'model',
        'year',
        'vin',
        'license_plate',
        'registration_expiry',
        'insurance_policy_number',
        'insurance_expiry',
        'fuel_type',
        'fuel_capacity',
        'load_capacity',
        'load_capacity_unit',
        'odometer_reading',
        'status',
        'notes',
    ];

    protected $casts = [
        'year' => 'integer',
        'registration_expiry' => 'date',
        'insurance_expiry' => 'date',
        'fuel_capacity' => 'decimal:2',
        'load_capacity' => 'decimal:2',
        'odometer_reading' => 'integer',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function shipments(): HasMany
    {
        return $this->hasMany(Shipment::class);
    }

    public function routes(): HasMany
    {
        return $this->hasMany(Route::class);
    }

    public function fuelRecords(): HasMany
    {
        return $this->hasMany(FuelRecord::class);
    }

    public function maintenanceRecords(): HasMany
    {
        return $this->hasMany(VehicleMaintenance::class);
    }
}
