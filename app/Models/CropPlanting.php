<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CropPlanting extends Model
{
    protected $fillable = [
        'farm_id',
        'crop_id',
        'planting_date',
        'expected_harvest_date',
        'actual_harvest_date',
        'seed_quantity',
        'seed_unit',
        'seed_variety',
        'planting_method',
        'spacing',
        'spacing_unit',
        'notes',
        'planted_by',
    ];

    protected $casts = [
        'planting_date' => 'date',
        'expected_harvest_date' => 'date',
        'actual_harvest_date' => 'date',
        'seed_quantity' => 'decimal:2',
        'spacing' => 'decimal:2',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function crop(): BelongsTo
    {
        return $this->belongsTo(Crop::class);
    }

    public function plantedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'planted_by');
    }
}
