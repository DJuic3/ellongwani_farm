<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Staff extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'farm_id',
        'user_id',
        'employee_id',
        'first_name',
        'last_name',
        'email',
        'phone',
        'address',
        'date_of_birth',
        'idnumber',
        'hire_date',
        'employment_type',
        'position_id',
        'department_id',
        'manager_id',
        'wage_type',
        'wage_amount',
        'currency',
        'status',
        'notes',
    ];

    protected $casts = [
        'date_of_birth' => 'date',
        'hire_date' => 'date',
        'wage_amount' => 'decimal:2',
    ];

    // Relationships
    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function attendanceRecords(): HasMany
    {
        return $this->hasMany(AttendanceRecord::class);
    }

    public function leaveRecords(): HasMany
    {
        return $this->hasMany(LeaveRecord::class);
    }

    public function position(): BelongsTo
    {
        return $this->belongsTo(Position::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function manager(): BelongsTo
    {
        return $this->belongsTo(Staff::class, 'manager_id');
    }

    public function directReports(): HasMany
    {
        return $this->hasMany(Staff::class, 'manager_id');
    }

    public function onboardingRecord(): HasMany
    {
        return $this->hasMany(OnboardingRecord::class);
    }

    public function assets(): HasMany
    {
        return $this->hasMany(EmployeeAsset::class);
    }

    public function loans(): HasMany
    {
        return $this->hasMany(EmployeeLoan::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(EmployeeDocument::class);
    }

    public function salaryLogs(): HasMany
    {
        return $this->hasMany(SalaryLog::class);
    }

    public function travelSubsistence(): HasMany
    {
        return $this->hasMany(TravelSubsistence::class);
    }

    public function performanceAppraisals(): HasMany
    {
        return $this->hasMany(PerformanceAppraisal::class);
    }

    public function disciplineRecords(): HasMany
    {
        return $this->hasMany(DisciplineRecord::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(EmployeeEvent::class);
    }

    public function exitClearance(): HasOne
    {
        return $this->hasOne(ExitClearance::class);
    }

    public static function generateNextEmployeeId(): string
    {
        $maxNumber = self::withTrashed()
            ->pluck('employee_id')
            ->map(function ($employeeId) {
                if (!is_string($employeeId)) {
                    return 0;
                }

                if (preg_match('/^EMP-(\d+)$/', $employeeId, $matches)) {
                    return (int) $matches[1];
                }

                return 0;
            })
            ->max() ?? 0;

        return self::formatEmployeeId($maxNumber + 1);
    }

    public static function formatEmployeeId(int $number): string
    {
        return 'EMP-' . str_pad((string) $number, 3, '0', STR_PAD_LEFT);
    }
}
