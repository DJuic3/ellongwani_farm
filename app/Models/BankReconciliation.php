<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BankReconciliation extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'financial_account_id',
        'reconciliation_number',
        'statement_date',
        'statement_balance',
        'book_balance',
        'reconciled_balance',
        'status',
        'notes',
        'reconciled_transactions',
        'outstanding_deposits',
        'outstanding_checks',
        'bank_errors',
        'book_errors',
        'adjustment_amount',
        'adjustment_reason',
        'reconciled_by',
        'reconciled_at',
    ];

    protected $casts = [
        'statement_date' => 'date',
        'statement_balance' => 'decimal:2',
        'book_balance' => 'decimal:2',
        'reconciled_balance' => 'decimal:2',
        'adjustment_amount' => 'decimal:2',
        'reconciled_at' => 'datetime',
        'reconciled_transactions' => 'array',
        'outstanding_deposits' => 'array',
        'outstanding_checks' => 'array',
        'bank_errors' => 'array',
        'book_errors' => 'array',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function financialAccount(): BelongsTo
    {
        return $this->belongsTo(FinancialAccount::class);
    }

    public function reconciledBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reconciled_by');
    }
}
