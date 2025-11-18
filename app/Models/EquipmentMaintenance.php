<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EquipmentMaintenance extends Model
{
    protected $table = 'equipment_maintenance';

    protected $fillable = [
        'farm_id',
        'equipment_id',
        'maintenance_date',
        'maintenance_type',
        'description',
        'work_performed',
        'parts_replaced',
        'cost',
        'currency',
        'hours_worked',
        'maintained_by',
        'notes',
    ];

    protected $casts = [
        'maintenance_date' => 'date',
        'cost' => 'decimal:2',
    ];

    // Relationships
    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function equipment(): BelongsTo
    {
        return $this->belongsTo(Equipment::class);
    }

    public function maintainedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'maintained_by');
    }
}

