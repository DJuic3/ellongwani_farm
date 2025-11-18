<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AnimalHealthRecord extends Model
{
    protected $fillable = [
        'farm_id',
        'animal_id',
        'record_date',
        'health_status',
        'condition',
        'symptoms',
        'diagnosis',
        'treatment',
        'medication',
        'medication_dosage',
        'medication_unit',
        'treatment_start_date',
        'treatment_end_date',
        'veterinarian_id',
        'cost',
        'cost_currency',
        'notes',
        'attachments',
    ];

    protected $casts = [
        'record_date' => 'date',
        'treatment_start_date' => 'date',
        'treatment_end_date' => 'date',
        'medication_dosage' => 'decimal:2',
        'cost' => 'decimal:2',
        'attachments' => 'array',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }

    public function veterinarian(): BelongsTo
    {
        return $this->belongsTo(User::class, 'veterinarian_id');
    }
}
