<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class CompanyProfile extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'company_name',
        'registration_number',
        'tax_id',
        'address',
        'phone',
        'email',
        'website',
        'description',
        'established_date',
        'industry',
        'number_of_employees',
        'additional_info',
    ];

    protected $casts = [
        'established_date' => 'date',
        'additional_info' => 'array',
    ];

    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }
}
