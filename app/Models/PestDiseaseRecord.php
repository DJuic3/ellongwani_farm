<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PestDiseaseRecord extends Model
{
    protected $fillable = [
        'farm_id',
        'crop_id',
        'location',
        'record_date',
        'type',
        'name',
        'severity',
        'affected_area',
        'area_unit',
        'symptoms',
        'treatment',
        'pesticide_used',
        'pesticide_quantity',
        'pesticide_unit',
        'treatment_date',
        'status',
        'notes',
        'images',
        'recorded_by',
    ];

    protected $casts = [
        'record_date' => 'date',
        'treatment_date' => 'date',
        'affected_area' => 'decimal:2',
        'pesticide_quantity' => 'decimal:2',
        'images' => 'array',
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
