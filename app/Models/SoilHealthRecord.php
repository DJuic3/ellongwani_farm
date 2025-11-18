<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SoilHealthRecord extends Model
{
    protected $fillable = [
        'farm_id',
        'crop_id',
        'location',
        'record_date',
        'ph_level',
        'nitrogen',
        'phosphorus',
        'potassium',
        'organic_matter',
        'moisture_content',
        'nutrient_analysis',
        'fertilizer_applied',
        'fertilizer_quantity',
        'fertilizer_unit',
        'fertilizer_date',
        'notes',
        'recorded_by',
    ];

    protected $casts = [
        'record_date' => 'date',
        'fertilizer_date' => 'date',
        'ph_level' => 'decimal:2',
        'nitrogen' => 'decimal:2',
        'phosphorus' => 'decimal:2',
        'potassium' => 'decimal:2',
        'organic_matter' => 'decimal:2',
        'moisture_content' => 'decimal:2',
        'fertilizer_quantity' => 'decimal:2',
        'nutrient_analysis' => 'array',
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
