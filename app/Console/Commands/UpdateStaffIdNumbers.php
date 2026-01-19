<?php

namespace App\Console\Commands;

use App\Models\Staff;
use Illuminate\Console\Command;

class UpdateStaffIdNumbers extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'staff:update-idnumbers';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Extract ID numbers from notes field and update idnumber column';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Starting to update staff ID numbers...');

        $staffRecords = Staff::whereNotNull('notes')
            ->where(function($query) {
                $query->where('notes', 'like', '%National ID:%')
                      ->orWhere('notes', 'like', '%ID:%')
                      ->orWhere('notes', 'like', '%id:%');
            })
            ->whereNull('idnumber') // Only update records that don't already have an idnumber
            ->get();

        $this->info("Found {$staffRecords->count()} staff records with ID numbers in notes.");

        $updated = 0;
        $skipped = 0;

        foreach ($staffRecords as $staff) {
            $notes = $staff->notes;
            
            // Try to extract ID number from various patterns
            $idNumber = null;
            
            // Pattern 1: "National ID: 29-189474N29"
            if (preg_match('/National ID:\s*([^\s]+)/i', $notes, $matches)) {
                $idNumber = trim($matches[1]);
            }
            // Pattern 2: "ID: 29-189474N29"
            elseif (preg_match('/ID:\s*([^\s]+)/i', $notes, $matches)) {
                $idNumber = trim($matches[1]);
            }
            // Pattern 3: "id: 29-189474N29"
            elseif (preg_match('/id:\s*([^\s]+)/i', $notes, $matches)) {
                $idNumber = trim($matches[1]);
            }
            // Pattern 4: Just the ID number format (e.g., "29-189474N29" or "58-149434F58")
            elseif (preg_match('/(\d{2}-\d{6}[A-Z]\d{2})/', $notes, $matches)) {
                $idNumber = trim($matches[1]);
            }
            // Pattern 5: Any format with numbers and dashes/letters
            elseif (preg_match('/([0-9A-Z\-]{8,20})/', $notes, $matches)) {
                $potentialId = trim($matches[1]);
                // Only use if it looks like an ID (contains numbers and possibly dashes/letters)
                if (preg_match('/\d/', $potentialId) && strlen($potentialId) >= 8) {
                    $idNumber = $potentialId;
                }
            }

            if ($idNumber && $idNumber !== 'NA' && strtoupper($idNumber) !== 'NA') {
                // Update the idnumber column
                $staff->idnumber = $idNumber;
                
                // Clean up notes - remove the ID number part
                $cleanedNotes = $notes;
                
                // Remove "National ID: {idnumber}" pattern
                $cleanedNotes = preg_replace('/National ID:\s*' . preg_quote($idNumber, '/') . '/i', '', $cleanedNotes);
                $cleanedNotes = preg_replace('/ID:\s*' . preg_quote($idNumber, '/') . '/i', '', $cleanedNotes);
                $cleanedNotes = preg_replace('/id:\s*' . preg_quote($idNumber, '/') . '/i', '', $cleanedNotes);
                
                // Remove standalone ID number if it matches the pattern
                $cleanedNotes = preg_replace('/\b' . preg_quote($idNumber, '/') . '\b/', '', $cleanedNotes);
                
                // Clean up extra spaces and trim
                $cleanedNotes = preg_replace('/\s+/', ' ', $cleanedNotes);
                $cleanedNotes = trim($cleanedNotes);
                
                // If notes is now empty or just whitespace, set to null
                if (empty($cleanedNotes)) {
                    $cleanedNotes = null;
                }
                
                $staff->notes = $cleanedNotes;
                $staff->save();
                
                $updated++;
                $this->info("Updated: {$staff->first_name} {$staff->last_name} - ID: {$idNumber}");
            } else {
                $skipped++;
                $this->warn("Skipped: {$staff->first_name} {$staff->last_name} - Could not extract ID from: {$notes}");
            }
        }

        $this->info("\nUpdate completed!");
        $this->info("Updated: {$updated} records");
        $this->info("Skipped: {$skipped} records");
        
        return Command::SUCCESS;
    }
}
