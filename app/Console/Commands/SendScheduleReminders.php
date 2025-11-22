<?php

namespace App\Console\Commands;

use App\Models\Schedule;
use App\Mail\ScheduleReminderMail;
use App\Services\NotificationService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class SendScheduleReminders extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'schedules:send-reminders 
                            {--hours=1 : Hours before schedule to send reminder (default: 1 hour)}
                            {--dry-run : Show what would be sent without actually sending}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send email and notification reminders for upcoming schedules';

    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        parent::__construct();
        $this->notificationService = $notificationService;
    }

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $hoursBefore = (int) $this->option('hours');
        $dryRun = $this->option('dry-run');

        $this->info("Checking for schedules due in the next {$hoursBefore} hours...");

        // Calculate the time window for reminders
        $now = Carbon::now();
        $reminderWindowStart = $now->copy()->addHours($hoursBefore)->startOfHour();
        $reminderWindowEnd = $now->copy()->addHours($hoursBefore + 1)->startOfHour();

        // Find active schedules that:
        // 1. Are active
        // 2. Have a start_date within the reminder window
        // 3. Have an assigned user
        // 4. Haven't sent a reminder in the last hour (to avoid duplicates)
        $schedules = Schedule::where('status', 'active')
            ->whereNotNull('assigned_to')
            ->whereDate('start_date', '>=', $now->toDateString())
            ->whereDate('start_date', '<=', $reminderWindowEnd->toDateString())
            ->where(function ($query) use ($reminderWindowStart, $reminderWindowEnd) {
                // Check if schedule is within reminder window
                $query->where(function ($q) use ($reminderWindowStart, $reminderWindowEnd) {
                    $q->whereDate('start_date', $reminderWindowStart->toDateString())
                      ->where(function ($q2) use ($reminderWindowStart) {
                          // If scheduled_time is set, check if it's within the window
                          $q2->whereNull('scheduled_time')
                             ->orWhereTime('scheduled_time', '>=', $reminderWindowStart->toTimeString());
                      });
                });
            })
            ->where(function ($query) use ($now) {
                // Only send if we haven't sent a reminder in the last hour
                $query->whereNull('last_reminder_sent_at')
                      ->orWhere('last_reminder_sent_at', '<', $now->copy()->subHour());
            })
            ->with(['assignedTo', 'farm'])
            ->get();

        if ($schedules->isEmpty()) {
            $this->info('No schedules found that need reminders.');
            return 0;
        }

        $this->info("Found {$schedules->count()} schedule(s) to remind.");

        $sentCount = 0;
        $failedCount = 0;

        foreach ($schedules as $schedule) {
            // Check if schedule is actually within the reminder window
            $scheduleDateTime = Carbon::parse($schedule->start_date);
            if ($schedule->scheduled_time) {
                $timeParts = explode(':', $schedule->scheduled_time);
                $scheduleDateTime->setTime((int)$timeParts[0], (int)$timeParts[1], 0);
            }

            $hoursUntilSchedule = $now->diffInHours($scheduleDateTime, false);

            // Only send if within the reminder window
            if ($hoursUntilSchedule > 0 && $hoursUntilSchedule <= $hoursBefore) {
                if ($dryRun) {
                    $this->line("  [DRY RUN] Would send reminder for: {$schedule->title} to {$schedule->assignedTo->name} ({$hoursUntilSchedule} hours until schedule)");
                    $sentCount++;
                } else {
                    try {
                        // Send email reminder
                        Mail::to($schedule->assignedTo->email)
                            ->send(new ScheduleReminderMail($schedule));

                        // Send in-app notification (1 hour before)
                        $scheduleTime = $schedule->scheduled_time 
                            ? Carbon::parse($schedule->scheduled_time)->format('H:i')
                            : 'all day';
                        
                        $this->notificationService->notifyScheduleReminder(
                            $schedule->farm_id,
                            $schedule->title,
                            $scheduleTime,
                            $schedule->assigned_to,
                            [
                                'schedule_id' => $schedule->id,
                                'schedule_date' => $schedule->start_date->format('Y-m-d'),
                            ]
                        );

                        // Update reminder tracking
                        $schedule->update([
                            'last_reminder_sent_at' => $now,
                            'next_reminder_at' => $scheduleDateTime->copy()->subHours($schedule->reminder_hours_before ?? 1),
                        ]);

                        $this->info("  ✓ Sent reminder (email + notification) for: {$schedule->title} to {$schedule->assignedTo->name}");
                        $sentCount++;
                    } catch (\Exception $e) {
                        Log::error('Failed to send schedule reminder', [
                            'schedule_id' => $schedule->id,
                            'error' => $e->getMessage(),
                        ]);
                        $this->error("  ✗ Failed to send reminder for: {$schedule->title} - {$e->getMessage()}");
                        $failedCount++;
                    }
                }
            }
        }

        if ($dryRun) {
            $this->info("\n[DRY RUN] Would have sent {$sentCount} reminder(s).");
        } else {
            $this->info("\nSent {$sentCount} reminder(s).");
            if ($failedCount > 0) {
                $this->warn("Failed to send {$failedCount} reminder(s).");
            }
        }

        return 0;
    }
}
