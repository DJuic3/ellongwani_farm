<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MarketTracker extends Model
{
    protected $fillable = [
        'farm_id',
        'product_name',
        'product_type',
        'tracking_date',
        'market_price',
        'currency',
        'sales_channel',
        'location',
        'unit',
        'demand_level',
        'competitor_analysis',
        'notes',
        'source',
    ];

    protected $casts = [
        'tracking_date' => 'date',
        'market_price' => 'decimal:2',
        'demand_level' => 'decimal:2',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }
}
