<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SupplierContract extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'supplier_id',
        'contract_number',
        'title',
        'description',
        'start_date',
        'end_date',
        'status',
        'contract_type',
        'total_value',
        'currency',
        'terms_conditions',
        'payment_terms',
        'renewal_period_months',
        'renewal_date',
        'notes',
        'attachments',
        'created_by',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'renewal_date' => 'date',
        'total_value' => 'decimal:2',
        'attachments' => 'array',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function purchaseOrders(): HasMany
    {
        return $this->hasMany(PurchaseOrder::class);
    }
}
