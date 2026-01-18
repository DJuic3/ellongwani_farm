<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VehicleMaintenance extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'vehicle_id',
        'maintenance_number',
        'type',
        'title',
        'description',
        'scheduled_date',
        'completed_date',
        'odometer_reading',
        'status',
        'cost',
        'currency',
        'service_provider',
        'parts_used',
        'notes',
        'next_service_due',
        'next_service_odometer',
        'performed_by',
    ];

    protected $casts = [
        'scheduled_date' => 'date',
        'completed_date' => 'date',
        'odometer_reading' => 'integer',
        'cost' => 'decimal:2',
        'next_service_due' => 'date',
        'next_service_odometer' => 'integer',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function performedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'performed_by');
    }
}
