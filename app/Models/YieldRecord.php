<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class YieldRecord extends Model
{
    protected $fillable = [
        'farm_id',
        'crop_id',
        'planting_id',
        'harvest_date',
        'yield_quantity',
        'yield_unit',
        'area_harvested',
        'area_unit',
        'yield_per_area',
        'quality_grade',
        'market_price',
        'currency',
        'storage_location',
        'notes',
        'harvested_by',
    ];

    protected $casts = [
        'harvest_date' => 'date',
        'yield_quantity' => 'decimal:2',
        'area_harvested' => 'decimal:2',
        'yield_per_area' => 'decimal:2',
        'market_price' => 'decimal:2',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function crop(): BelongsTo
    {
        return $this->belongsTo(Crop::class);
    }

    public function planting(): BelongsTo
    {
        return $this->belongsTo(CropPlanting::class);
    }

    public function harvestedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'harvested_by');
    }
}
