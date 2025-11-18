<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Currency extends Model
{
    protected $fillable = [
        'code',
        'name',
        'symbol',
        'rate_to_usd',
        'is_default',
        'is_active',
        'decimal_places',
    ];

    protected $casts = [
        'rate_to_usd' => 'decimal:4',
        'is_default' => 'boolean',
        'is_active' => 'boolean',
        'decimal_places' => 'integer',
    ];

    /**
     * Convert amount from this currency to USD
     */
    public function toUsd(float $amount): float
    {
        if ($this->code === 'USD') {
            return $amount;
        }
        return $amount / $this->rate_to_usd;
    }

    /**
     * Convert amount from USD to this currency
     */
    public function fromUsd(float $usdAmount): float
    {
        if ($this->code === 'USD') {
            return $usdAmount;
        }
        return $usdAmount * $this->rate_to_usd;
    }

    /**
     * Convert amount from one currency to another
     */
    public static function convert(float $amount, Currency $from, Currency $to): float
    {
        if ($from->code === $to->code) {
            return $amount;
        }
        
        // Convert to USD first, then to target currency
        $usdAmount = $from->toUsd($amount);
        return $to->fromUsd($usdAmount);
    }

    /**
     * Get default currency
     */
    public static function getDefault(): ?self
    {
        return self::where('is_default', true)->where('is_active', true)->first();
    }

    /**
     * Format amount with currency symbol
     */
    public function format(float $amount): string
    {
        $formatted = number_format($amount, $this->decimal_places);
        
        if ($this->symbol === '$') {
            return $this->symbol . $formatted;
        }
        
        return $formatted . ' ' . $this->symbol;
    }
}
