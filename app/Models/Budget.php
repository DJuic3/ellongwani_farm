<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Budget extends Model
{
    protected $fillable = [
        'farm_id',
        'name',
        'description',
        'fiscal_year',
        'period',
        'total_budget',
        'spent_amount',
        'currency',
        'category_budgets',
        'start_date',
        'end_date',
        'status',
        'notes',
    ];

    protected $casts = [
        'fiscal_year' => 'integer',
        'total_budget' => 'decimal:2',
        'spent_amount' => 'decimal:2',
        'start_date' => 'date',
        'end_date' => 'date',
        'category_budgets' => 'array',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }
}
