<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WeightRecord extends Model
{
    protected $fillable = [
        'farm_id',
        'animal_id',
        'weighing_date',
        'weighing_time',
        'weight',
        'unit',
        'weighing_purpose',
        'notes',
        'recorded_by',
    ];

    protected $casts = [
        'weighing_date' => 'date',
        'weight' => 'decimal:2',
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
