<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JournalEntryLine extends Model
{
    protected $fillable = [
        'journal_entry_id',
        'financial_account_id',
        'line_description',
        'debit_amount',
        'credit_amount',
        'currency',
        'rate_to_usd',
        'debit_usd',
        'credit_usd',
        'line_order',
    ];

    protected $casts = [
        'debit_amount' => 'decimal:2',
        'credit_amount' => 'decimal:2',
        'rate_to_usd' => 'decimal:6',
        'debit_usd' => 'decimal:2',
        'credit_usd' => 'decimal:2',
    ];

    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(JournalEntry::class);
    }

    public function financialAccount(): BelongsTo
    {
        return $this->belongsTo(FinancialAccount::class);
    }
}
