<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductPriceLevel extends Model
{
    protected $fillable = [
        'inventory_item_id',
        'price_level',
        'price',
        'minimum_quantity',
        'valid_from',
        'valid_to',
        'is_active',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'minimum_quantity' => 'decimal:2',
        'valid_from' => 'date',
        'valid_to' => 'date',
        'is_active' => 'boolean',
    ];

    public function inventoryItem(): BelongsTo
    {
        return $this->belongsTo(InventoryItem::class);
    }
}
