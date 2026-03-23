<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Animal extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'animal_id',
        'name',
        'type',
        'breed',
        'quantity',
        'display_order',
        'gender',
        'date_of_birth',
        'date_acquired',
        'mother_id',
        'father_id',
        'location',
        'status',
        'notes',
        'image_path',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'display_order' => 'integer',
        'date_of_birth' => 'date',
        'date_acquired' => 'date',
    ];

    // Relationships
    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function healthRecords(): HasMany
    {
        return $this->hasMany(AnimalHealthRecord::class);
    }

    public function feedingRecords(): HasMany
    {
        return $this->hasMany(AnimalFeedingRecord::class);
    }

    public function breedingRecords(): HasMany
    {
        return $this->hasMany(BreedingRecord::class, 'female_animal_id');
    }

    public function productionRecords(): HasMany
    {
        return $this->hasMany(ProductionRecord::class);
    }

    public function weightRecords(): HasMany
    {
        return $this->hasMany(WeightRecord::class);
    }

    // Auto-generate animal ID
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($animal) {
            if (empty($animal->animal_id)) {
                $farm = Farm::find($animal->farm_id);
                $prefix = strtoupper(substr($farm->name ?? 'FARM', 0, 3));
                $type = strtoupper(substr($animal->type ?? 'ANM', 0, 3));
                $count = static::where('farm_id', $animal->farm_id)
                    ->where('type', $animal->type)
                    ->count() + 1;
                $animal->animal_id = $prefix . '-' . $type . '-' . str_pad($count, 3, '0', STR_PAD_LEFT);
            }
        });
    }
}
