<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserActivityLog extends Model
{
    protected $fillable = [
        'user_id',
        'farm_id',
        'action',
        'method',
        'path',
        'route_name',
        'status_code',
        'ip_address',
        'user_agent',
        'request_data',
    ];

    protected function casts(): array
    {
        return [
            'request_data' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }
}

