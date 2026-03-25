<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InventoryItem extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'name',
        'sku',
        'barcode',
        'category',
        'unit',
        'quantity',
        'total_eggs_collected',
        'breakages',
        'production',
        'laying_percentage',
        'minimum_stock_level',
        'unit_cost',
        'currency',
        'supplier',
        'storage_location',
        'expiry_date',
        'notes',
        'images',
        'is_sellable',
        'retail_price',
        'wholesale_price',
        'bulk_price',
        'staff_price',
        'promotional_price',
    ];

    protected $casts = [
        'quantity' => 'decimal:2',
        'total_eggs_collected' => 'decimal:2',
        'breakages' => 'decimal:2',
        'production' => 'decimal:2',
        'laying_percentage' => 'decimal:2',
        'minimum_stock_level' => 'decimal:2',
        'unit_cost' => 'decimal:2',
        'expiry_date' => 'date',
        'images' => 'array',
        'is_sellable' => 'boolean',
        'retail_price' => 'decimal:2',
        'wholesale_price' => 'decimal:2',
        'bulk_price' => 'decimal:2',
        'staff_price' => 'decimal:2',
        'promotional_price' => 'decimal:2',
    ];

    // Relationships
    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function priceLevels(): HasMany
    {
        return $this->hasMany(ProductPriceLevel::class);
    }

    public function saleItems(): HasMany
    {
        return $this->hasMany(SaleItem::class);
    }

    /**
     * Get price based on price level
     */
    public function getPriceByLevel(string $level): ?float
    {
        $priceField = $level . '_price';
        return $this->$priceField ?? null;
    }

    /**
     * Check if item is in stock
     */
    public function isInStock(float $quantity = 1): bool
    {
        return $this->quantity >= $quantity;
    }

    /**
     * Check if item is low stock
     */
    public function isLowStock(): bool
    {
        if (!$this->minimum_stock_level) {
            return false;
        }
        return $this->quantity <= $this->minimum_stock_level;
    }
}

