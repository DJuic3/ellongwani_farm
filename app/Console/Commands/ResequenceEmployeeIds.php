<?php

namespace App\Console\Commands;

use App\Models\Staff;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ResequenceEmployeeIds extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'staff:resequence-employee-ids {--dry-run : Preview without saving changes}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Resequence all employee IDs to EMP-001, EMP-002, ...';

    public function handle(): int
    {
        $dryRun = (bool) $this->option('dry-run');
        $staffRecords = Staff::withTrashed()->orderBy('id')->get(['id', 'employee_id']);

        if ($staffRecords->isEmpty()) {
            $this->warn('No staff records found.');
            return self::SUCCESS;
        }

        $updates = [];
        $counter = 1;

        foreach ($staffRecords as $staff) {
            $newEmployeeId = Staff::formatEmployeeId($counter);
            $counter++;

            if ($staff->employee_id !== $newEmployeeId) {
                $updates[] = [
                    'id' => (int) $staff->id,
                    'old' => (string) $staff->employee_id,
                    'new' => $newEmployeeId,
                ];
            }
        }

        if (empty($updates)) {
            $this->info('All employee IDs are already in sequence.');
            return self::SUCCESS;
        }

        $this->info('Planned employee ID updates: ' . count($updates));
        foreach (array_slice($updates, 0, 10) as $update) {
            $this->line("Staff #{$update['id']}: {$update['old']} -> {$update['new']}");
        }
        if (count($updates) > 10) {
            $this->line('... and ' . (count($updates) - 10) . ' more');
        }

        if ($dryRun) {
            $this->comment('Dry run mode: no records were updated.');
            return self::SUCCESS;
        }

        DB::transaction(function () use ($staffRecords) {
            // Phase 1: move to temporary values to avoid unique key collisions.
            foreach ($staffRecords as $staff) {
                Staff::withTrashed()
                    ->where('id', $staff->id)
                    ->update(['employee_id' => 'TMP-EMP-' . $staff->id]);
            }

            // Phase 2: assign final sequence values.
            $sequence = 1;
            foreach ($staffRecords as $staff) {
                Staff::withTrashed()
                    ->where('id', $staff->id)
                    ->update(['employee_id' => Staff::formatEmployeeId($sequence)]);
                $sequence++;
            }
        });

        $this->info('Employee IDs resequenced successfully.');
        return self::SUCCESS;
    }
}
