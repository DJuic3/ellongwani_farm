<?php

namespace App\Console\Commands;

use App\Models\AttendanceRecord;
use App\Models\DisciplineRecord;
use App\Models\EmployeeAsset;
use App\Models\EmployeeAuditLog;
use App\Models\EmployeeDocument;
use App\Models\EmployeeEvent;
use App\Models\EmployeeLoan;
use App\Models\ExitClearance;
use App\Models\LeaveRecord;
use App\Models\OnboardingRecord;
use App\Models\PerformanceAppraisal;
use App\Models\SalaryLog;
use App\Models\StaffTrainingRecord;
use App\Models\TravelSubsistence;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Collection;

class BackfillEmployeeAuditLogs extends Command
{
    protected $signature = 'staff:backfill-audit-logs
        {--dry-run : Preview audit logs that would be created}
        {--farm-id= : Limit backfill to a specific farm ID}';

    protected $description = 'Backfill baseline employee audit logs for existing HR records';

    /**
     * @return array<string, class-string<Model>>
     */
    private function modelMap(): array
    {
        return [
            'attendance' => AttendanceRecord::class,
            'leave' => LeaveRecord::class,
            'training' => StaffTrainingRecord::class,
            'discipline' => DisciplineRecord::class,
            'salary_log' => SalaryLog::class,
            'employee_loan' => EmployeeLoan::class,
            'employee_asset' => EmployeeAsset::class,
            'onboarding' => OnboardingRecord::class,
            'employee_document' => EmployeeDocument::class,
            'travel_subsistence' => TravelSubsistence::class,
            'performance_appraisal' => PerformanceAppraisal::class,
            'employee_event' => EmployeeEvent::class,
            'exit_clearance' => ExitClearance::class,
        ];
    }

    public function handle(): int
    {
        $dryRun = (bool) $this->option('dry-run');
        $farmId = $this->option('farm-id');

        if ($farmId !== null && !is_numeric($farmId)) {
            $this->error('The --farm-id option must be numeric.');
            return self::FAILURE;
        }

        $summary = [];
        $totalWouldCreate = 0;
        $totalCreated = 0;

        foreach ($this->modelMap() as $modelType => $modelClass) {
            $query = $modelClass::query()->select(['id', 'farm_id', 'staff_id', 'created_at']);

            if (in_array(SoftDeletes::class, class_uses_recursive($modelClass), true)) {
                $query->withTrashed();
            }

            if ($farmId !== null) {
                $query->where('farm_id', (int) $farmId);
            }

            $recordsScanned = 0;
            $wouldCreate = 0;
            $created = 0;

            $query->chunkById(500, function (Collection $records) use (
                $dryRun,
                $modelType,
                &$recordsScanned,
                &$wouldCreate,
                &$created
            ): void {
                $recordsScanned += $records->count();

                $existingCreatedIds = EmployeeAuditLog::query()
                    ->where('model_type', $modelType)
                    ->where('action', 'created')
                    ->whereIn('model_id', $records->pluck('id'))
                    ->pluck('model_id')
                    ->flip();

                $insertRows = [];

                foreach ($records as $record) {
                    if ((int) ($record->farm_id ?? 0) <= 0 || (int) ($record->staff_id ?? 0) <= 0) {
                        continue;
                    }

                    if ($existingCreatedIds->has((int) $record->id)) {
                        continue;
                    }

                    $wouldCreate++;

                    if ($dryRun) {
                        continue;
                    }

                    $timestamp = $record->created_at ?? now();

                    $insertRows[] = [
                        'farm_id' => (int) $record->farm_id,
                        'staff_id' => (int) $record->staff_id,
                        'model_type' => $modelType,
                        'model_id' => (int) $record->id,
                        'action' => 'created',
                        'field_name' => null,
                        'old_value' => null,
                        'new_value' => null,
                        'description' => 'Backfilled baseline record',
                        'changed_by' => null,
                        'ip_address' => 'system-backfill',
                        'user_agent' => 'artisan-backfill',
                        'created_at' => $timestamp,
                        'updated_at' => $timestamp,
                    ];
                }

                if (!$dryRun && !empty($insertRows)) {
                    EmployeeAuditLog::insert($insertRows);
                    $created += count($insertRows);
                }
            });

            $summary[] = [
                'model_type' => $modelType,
                'scanned' => $recordsScanned,
                'would_create' => $wouldCreate,
                'created' => $created,
            ];

            $totalWouldCreate += $wouldCreate;
            $totalCreated += $created;
        }

        $this->table(
            ['Model Type', 'Records Scanned', 'Would Create', 'Created'],
            array_map(static fn (array $row) => [
                $row['model_type'],
                $row['scanned'],
                $row['would_create'],
                $row['created'],
            ], $summary)
        );

        if ($dryRun) {
            $this->info("Dry run complete. {$totalWouldCreate} audit logs would be created.");
            return self::SUCCESS;
        }

        $this->info("Backfill complete. {$totalCreated} audit logs created.");
        return self::SUCCESS;
    }
}
