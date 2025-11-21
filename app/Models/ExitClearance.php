<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class ExitClearance extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'staff_id',
        'exit_date',
        'exit_type',
        'reason',
        'asset_returned',
        'asset_return_date',
        'documents_handed_over',
        'documents_handover_date',
        'system_access_revoked',
        'access_revoked_date',
        'final_payment_processed',
        'final_payment_date',
        'exit_interview_completed',
        'exit_interview_date',
        'exit_interview_notes',
        'status',
        'initiated_by',
        'cleared_by',
        'clearance_completion_date',
        'notes',
    ];

    protected $casts = [
        'exit_date' => 'date',
        'asset_return_date' => 'date',
        'documents_handover_date' => 'date',
        'access_revoked_date' => 'date',
        'final_payment_date' => 'date',
        'exit_interview_date' => 'date',
        'clearance_completion_date' => 'date',
        'asset_returned' => 'boolean',
        'documents_handed_over' => 'boolean',
        'system_access_revoked' => 'boolean',
        'final_payment_processed' => 'boolean',
        'exit_interview_completed' => 'boolean',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function initiator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'initiated_by');
    }

    public function clearer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cleared_by');
    }
}
