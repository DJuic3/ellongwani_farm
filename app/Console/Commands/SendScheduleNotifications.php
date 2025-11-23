<?php

namespace App\Console\Commands;

use App\Models\Schedule;
use App\Mail\ScheduleReminderMail;
use App\Services\NotificationService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class SendScheduleNotifications extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'schedules:send-notifications 
                            {--dry-run : Show what would be sent without actually sending}
                            {--window=5 : Time window in minutes to check for schedules (default: 5 minutes)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send email notifications when schedule time is reached';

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
        $dryRun = $this->option('dry-run');
        $windowMinutes = (int) $this->option('window');

        $this->info("Checking for schedules that are due now (within {$windowMinutes} minute window)...");

        $now = Carbon::now();
        $windowStart = $now->copy()->subMinutes($windowMinutes);
        $windowEnd = $now->copy()->addMinutes($windowMinutes);

        // Find active schedules that:
        // 1. Are active
        // 2. Have start_date matching today
        // 3. Have scheduled_time within the window (or no scheduled_time for all-day schedules)
        // 4. Have an assigned user
        // 5. Haven't sent a notification yet (or sent more than the window ago for recurring)
        $schedules = Schedule::where('status', 'active')
            ->whereNotNull('assigned_to')
            ->whereDate('start_date', $now->toDateString())
            ->where(function ($query) use ($windowStart, $windowEnd, $now) {
                // For schedules with specific time, check if time is within window
                $query->where(function ($q) use ($windowStart, $windowEnd) {
                    // Schedules with specific time
                    $q->whereNotNull('scheduled_time')
                      ->whereTime('scheduled_time', '>=', $windowStart->format('H:i:s'))
                      ->whereTime('scheduled_time', '<=', $windowEnd->format('H:i:s'));
                })
                // Or all-day schedules (no specific time) - send once at start of day
                ->orWhere(function ($q) use ($now) {
                    $currentTime = $now->format('H:i:s');
                    $q->whereNull('scheduled_time')
                      ->whereRaw("TIME(?) >= '00:00:00'", [$currentTime])
                      ->whereRaw("TIME(?) <= '01:00:00'", [$currentTime]); // Send between midnight and 1 AM
                });
            })
            ->where(function ($query) use ($now, $windowMinutes) {
                // Only send if we haven't sent a notification yet, or for recurring schedules
                $query->whereNull('notification_sent_at')
                      ->orWhere(function ($q) use ($now, $windowMinutes) {
                          // For recurring schedules, allow sending again if last sent was more than window ago
                          $q->where('is_recurring', true)
                            ->where('notification_sent_at', '<', $now->copy()->subMinutes($windowMinutes * 2));
                      });
            })
            ->with(['assignedTo', 'farm'])
            ->get();

        if ($schedules->isEmpty()) {
            $this->info('No schedules found that are due now.');
            return 0;
        }

        $this->info("Found {$schedules->count()} schedule(s) that are due now.");

        $sentCount = 0;
        $failedCount = 0;

        foreach ($schedules as $schedule) {
            // Calculate the exact schedule datetime
            $scheduleDateTime = Carbon::parse($schedule->start_date);
            if ($schedule->scheduled_time) {
                $timeParts = explode(':', $schedule->scheduled_time);
                $scheduleDateTime->setTime((int)$timeParts[0], (int)$timeParts[1], 0);
            } else {
                // For all-day schedules, set to start of day
                $scheduleDateTime->setTime(0, 0, 0);
            }

            // Check if schedule is actually within the window
            $minutesDiff = abs($now->diffInMinutes($scheduleDateTime, false));
            
            if ($minutesDiff <= $windowMinutes) {
                if ($dryRun) {
                    $this->line("  [DRY RUN] Would send notification for: {$schedule->title} to {$schedule->assignedTo->name} (due now)");
                    $sentCount++;
                } else {
                    try {
                        // Send email notification
                        Mail::to($schedule->assignedTo->email)
                            ->send(new ScheduleReminderMail($schedule));

                        // Send in-app notification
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
                                'type' => 'schedule_due',
                            ]
                        );

                        // Update notification tracking
                        $schedule->update([
                            'notification_sent_at' => $now,
                        ]);

                        $this->info("  ✓ Sent notification (email + in-app) for: {$schedule->title} to {$schedule->assignedTo->name}");
                        $sentCount++;
                    } catch (\Exception $e) {
                        Log::error('Failed to send schedule notification', [
                            'schedule_id' => $schedule->id,
                            'error' => $e->getMessage(),
                        ]);
                        $this->error("  ✗ Failed to send notification for: {$schedule->title} - {$e->getMessage()}");
                        $failedCount++;
                    }
                }
            }
        }

        if ($dryRun) {
            $this->info("\n[DRY RUN] Would have sent {$sentCount} notification(s).");
        } else {
            $this->info("\nSent {$sentCount} notification(s).");
            if ($failedCount > 0) {
                $this->warn("Failed to send {$failedCount} notification(s).");
            }
        }

        return 0;
    }
}
