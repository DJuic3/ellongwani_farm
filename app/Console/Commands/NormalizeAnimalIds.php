<?php

namespace App\Console\Commands;

use App\Models\Animal;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class NormalizeAnimalIds extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'animals:normalize-ids {--dry-run : Show changes without saving}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Normalize animal IDs to 3-digit suffix format (e.g. ELL-CAT-001)';

    public function handle(): int
    {
        $dryRun = (bool) $this->option('dry-run');

        $animals = Animal::query()
            ->select(['id', 'animal_id'])
            ->orderBy('id')
            ->get();

        if ($animals->isEmpty()) {
            $this->info('No animal records found.');
            return self::SUCCESS;
        }

        $changes = [];
        foreach ($animals as $animal) {
            $currentId = (string) $animal->animal_id;
            if ($currentId === '' || !str_contains($currentId, '-')) {
                continue;
            }

            $parts = explode('-', $currentId);
            if (count($parts) < 3) {
                continue;
            }

            $suffix = array_pop($parts);
            if (!preg_match('/^\d+$/', $suffix)) {
                continue;
            }

            $numeric = (int) $suffix;
            $newSuffix = str_pad((string) $numeric, 3, '0', STR_PAD_LEFT);
            $newId = implode('-', $parts) . '-' . $newSuffix;

            if ($newId !== $currentId) {
                $changes[] = [
                    'id' => $animal->id,
                    'old' => $currentId,
                    'new' => $newId,
                ];
            }
        }

        if (empty($changes)) {
            $this->info('All animal IDs are already normalized.');
            return self::SUCCESS;
        }

        $this->info('Animal IDs to update: ' . count($changes));
        $preview = array_slice($changes, 0, 20);
        foreach ($preview as $row) {
            $this->line("#{$row['id']}: {$row['old']} -> {$row['new']}");
        }
        if (count($changes) > 20) {
            $this->line('... and ' . (count($changes) - 20) . ' more');
        }

        if ($dryRun) {
            $this->warn('Dry run only. No records were updated.');
            return self::SUCCESS;
        }

        DB::transaction(function () use ($changes): void {
            foreach ($changes as $row) {
                Animal::where('id', $row['id'])->update([
                    'animal_id' => $row['new'],
                ]);
            }
        });

        $this->info('Animal IDs normalized successfully.');
        return self::SUCCESS;
    }
}

