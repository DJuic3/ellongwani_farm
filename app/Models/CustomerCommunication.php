<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomerCommunication extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'customer_id',
        'communication_type',
        'direction',
        'subject',
        'message',
        'status',
        'priority',
        'category',
        'response',
        'response_date',
        'requires_followup',
        'followup_date',
        'satisfaction_rating',
        'feedback_notes',
        'attachments',
        'contacted_by',
    ];

    protected $casts = [
        'response_date' => 'date',
        'followup_date' => 'date',
        'requires_followup' => 'boolean',
        'attachments' => 'array',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function contactedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'contacted_by');
    }
}
