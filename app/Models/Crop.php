<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Crop extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'name',
        'variety',
        'location',
        'area',
        'area_unit',
        'status',
        'planting_date',
        'plant_population',
        'notes',
        'coordinates',
    ];

    protected $casts = [
        'area' => 'decimal:2',
        'planting_date' => 'date',
        'coordinates' => 'array',
    ];

    // Relationships
    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function plantings(): HasMany
    {
        return $this->hasMany(CropPlanting::class);
    }

    public function soilHealthRecords(): HasMany
    {
        return $this->hasMany(SoilHealthRecord::class);
    }

    public function irrigationRecords(): HasMany
    {
        return $this->hasMany(IrrigationRecord::class);
    }

    public function pestDiseaseRecords(): HasMany
    {
        return $this->hasMany(PestDiseaseRecord::class);
    }

    public function yieldRecords(): HasMany
    {
        return $this->hasMany(YieldRecord::class);
    }
}
