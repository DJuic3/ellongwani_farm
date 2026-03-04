<?php

namespace App\Console\Commands;

use App\Models\Staff;
use Illuminate\Console\Command;

class NormalizeStaffIdNumbers extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'staff:normalize-idnumbers {--dry-run : Preview changes without saving}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Normalize staff ID numbers to 00-0000000-X-00 format';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $dryRun = (bool) $this->option('dry-run');

        $this->info($dryRun
            ? 'Dry run: checking staff ID numbers...'
            : 'Normalizing staff ID numbers...');

        $staffMembers = Staff::whereNotNull('idnumber')->get(['id', 'first_name', 'last_name', 'idnumber']);

        $checked = 0;
        $updated = 0;
        $unchanged = 0;
        $skipped = 0;

        foreach ($staffMembers as $staff) {
            $checked++;
            $current = trim((string) $staff->idnumber);
            $normalized = $this->normalizeIdNumber($current);

            if ($normalized === null) {
                $skipped++;
                $this->warn("Skipped [{$staff->id}] {$staff->first_name} {$staff->last_name}: {$current}");
                continue;
            }

            if ($normalized === $current) {
                $unchanged++;
                continue;
            }

            if (!$dryRun) {
                $staff->idnumber = $normalized;
                $staff->save();
            }

            $updated++;
            $this->line("Updated [{$staff->id}] {$staff->first_name} {$staff->last_name}: {$current} -> {$normalized}");
        }

        $this->newLine();
        $this->info("Checked: {$checked}");
        $this->info("Updated: {$updated}");
        $this->info("Unchanged: {$unchanged}");
        $this->info("Skipped (manual review): {$skipped}");

        if ($dryRun) {
            $this->comment('No records were modified. Re-run without --dry-run to apply changes.');
        }

        return Command::SUCCESS;
    }

    private function normalizeIdNumber(string $value): ?string
    {
        $cleaned = strtoupper((string) preg_replace('/[^0-9A-Za-z]/', '', $value));

        // New canonical data shape: 2 digits + 7 digits + 1 letter + 2 digits = 12 chars.
        if (preg_match('/^\d{2}\d{7}[A-Z]\d{2}$/', $cleaned)) {
            return substr($cleaned, 0, 2) . '-' .
                substr($cleaned, 2, 7) . '-' .
                substr($cleaned, 9, 1) . '-' .
                substr($cleaned, 10, 2);
        }

        // Legacy shape: 2 digits + 6 digits + 1 letter + 2 digits = 11 chars.
        // To migrate to the new format, left-pad the middle numeric block with 0.
        if (preg_match('/^\d{2}\d{6}[A-Z]\d{2}$/', $cleaned)) {
            return substr($cleaned, 0, 2) . '-' .
                '0' . substr($cleaned, 2, 6) . '-' .
                substr($cleaned, 8, 1) . '-' .
                substr($cleaned, 9, 2);
        }

        return null;
    }
}
