<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BreedingRecord extends Model
{
    protected $fillable = [
        'farm_id',
        'female_animal_id',
        'male_animal_id',
        'breeding_date',
        'breeding_method',
        'expected_due_date',
        'actual_due_date',
        'pregnancy_status',
        'pregnancy_check_date',
        'offspring_count',
        'notes',
        'recorded_by',
    ];

    protected $casts = [
        'breeding_date' => 'date',
        'expected_due_date' => 'date',
        'actual_due_date' => 'date',
        'pregnancy_check_date' => 'date',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function femaleAnimal(): BelongsTo
    {
        return $this->belongsTo(Animal::class, 'female_animal_id');
    }

    public function maleAnimal(): BelongsTo
    {
        return $this->belongsTo(Animal::class, 'male_animal_id');
    }

    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
