<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductionRecord extends Model
{
    protected $fillable = [
        'farm_id',
        'animal_id',
        'record_date',
        'production_type',
        'quantity',
        'unit',
        'total_eggs_collected',
        'breakages',
        'production',
        'laying_percentage',
        'quality_grade',
        'notes',
        'recorded_by',
    ];

    protected $casts = [
        'record_date' => 'date',
        'quantity' => 'decimal:2',
        'production' => 'decimal:2',
        'laying_percentage' => 'decimal:2',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }

    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
