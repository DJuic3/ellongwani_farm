<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AnimalFeedingRecord extends Model
{
    protected $fillable = [
        'farm_id',
        'animal_id',
        'feeding_group',
        'feeding_date',
        'feeding_time',
        'feed_type',
        'quantity',
        'unit',
        'supplements',
        'notes',
        'recorded_by',
    ];

    protected $casts = [
        'feeding_date' => 'date',
        'quantity' => 'decimal:2',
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
