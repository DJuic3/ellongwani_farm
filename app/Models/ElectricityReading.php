<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ElectricityReading extends Model
{
    protected $fillable = [
        'farm_id',
        'electricity_meter_id',
        'reading_date',
        'meter_reading',
        'previous_reading',
        'units_consumed',
        'cost_per_unit',
        'total_cost',
        'fixed_charges',
        'tax_amount',
        'total_bill',
        'currency',
        'bill_number',
        'bill_date',
        'due_date',
        'payment_status',
        'notes',
        'recorded_by',
    ];

    protected $casts = [
        'reading_date' => 'date',
        'meter_reading' => 'decimal:2',
        'previous_reading' => 'decimal:2',
        'units_consumed' => 'decimal:2',
        'cost_per_unit' => 'decimal:4',
        'total_cost' => 'decimal:2',
        'fixed_charges' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'total_bill' => 'decimal:2',
        'bill_date' => 'date',
        'due_date' => 'date',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function electricityMeter(): BelongsTo
    {
        return $this->belongsTo(ElectricityMeter::class);
    }

    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
