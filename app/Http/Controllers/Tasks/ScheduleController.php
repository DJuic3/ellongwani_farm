<?php

namespace App\Http\Controllers\Tasks;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use App\Events\DataUpdated;
use App\Mail\ScheduleReminderMail;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;

class ScheduleController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Schedules/Index', [
                'noFarm' => true,
                'schedules' => [
                    'data' => [],
                    'current_page' => 1,
                    'first_page_url' => null,
                    'from' => null,
                    'last_page' => 1,
                    'last_page_url' => null,
                    'links' => [],
                    'next_page_url' => null,
                    'path' => request()->url(),
                    'per_page' => 15,
                    'prev_page_url' => null,
                    'to' => null,
                    'total' => 0,
                ],
            ]);
        }
        
        $schedules = Schedule::where('farm_id', $farmId)
            ->with(['assignedTo'])
            ->latest('start_date')
            ->paginate(15);

        return Inertia::render('Schedules/Index', [
            'schedules' => $schedules,
        ]);
    }

    public function create(): Response
    {
        $users = \App\Models\User::whereHas('farms', function($query) {
            $query->where('farms.id', auth()->user()->current_farm_id);
        })->get(['id', 'name']);

        return Inertia::render('Schedules/Create', [
            'users' => $users,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'schedule_type' => 'required|in:task,feeding,irrigation,maintenance,harvest,other',
            'frequency' => 'required|in:daily,weekly,monthly,yearly,custom',
            'scheduled_time' => 'nullable',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'is_recurring' => 'boolean',
            'status' => 'required|in:active,paused,completed,cancelled',
            'assigned_to' => 'nullable|exists:users,id',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['is_recurring'] = $validated['is_recurring'] ?? false;
        $validated['reminder_hours_before'] = $validated['reminder_hours_before'] ?? 24;
        
        // Convert scheduled_time from datetime string to time format if provided
        if (isset($validated['scheduled_time']) && $validated['scheduled_time']) {
            try {
                // Try to parse as datetime and extract time
                $datetime = Carbon::parse($validated['scheduled_time']);
                $validated['scheduled_time'] = $datetime->format('H:i:s');
            } catch (\Exception $e) {
                // If parsing fails, try to extract time from string directly
                if (preg_match('/(\d{1,2}):(\d{2})/', $validated['scheduled_time'], $matches)) {
                    $validated['scheduled_time'] = sprintf('%02d:%02d:00', $matches[1], $matches[2]);
                } else {
                    $validated['scheduled_time'] = null;
                }
            }
        }
        
        $schedule = Schedule::create($validated);

        // Calculate next reminder time
        if ($schedule->assigned_to && $schedule->status === 'active') {
            $scheduleDateTime = Carbon::parse($schedule->start_date);
            if ($schedule->scheduled_time) {
                $timeParts = explode(':', $schedule->scheduled_time);
                $scheduleDateTime->setTime((int)$timeParts[0], (int)$timeParts[1], 0);
            }
            $schedule->update([
                'next_reminder_at' => $scheduleDateTime->copy()->subHours($schedule->reminder_hours_before),
            ]);

            // Optionally send immediate notification when schedule is created
            if ($request->has('send_notification') && $request->input('send_notification')) {
                try {
                    $schedule->load('assignedTo');
                    Mail::to($schedule->assignedTo->email)
                        ->send(new ScheduleReminderMail($schedule));
                } catch (\Exception $e) {
                    // Log error but don't fail the request
                    \Log::error('Failed to send schedule creation notification', [
                        'schedule_id' => $schedule->id,
                        'error' => $e->getMessage(),
                    ]);
                }
            }
        }

        event(new DataUpdated($farmId, 'schedule', ['id' => $schedule->id]));

        return redirect()->route('schedules.show', $schedule->id)
            ->with('success', 'Schedule created successfully.');
    }

    public function show(Schedule $schedule): Response
    {
        $schedule->load(['assignedTo']);

        return Inertia::render('Schedules/Show', [
            'schedule' => $schedule,
        ]);
    }

    /**
     * Send email reminder for a schedule
     */
    public function sendReminder(Request $request, Schedule $schedule)
    {
        // Check if schedule has an assigned user
        if (!$schedule->assigned_to) {
            return back()->withErrors(['error' => 'Schedule must have an assigned user to send reminder.']);
        }

        $schedule->load('assignedTo');

        if (!$schedule->assignedTo || !$schedule->assignedTo->email) {
            return back()->withErrors(['error' => 'Assigned user does not have an email address.']);
        }

        try {
            // Send email reminder
            Mail::to($schedule->assignedTo->email)
                ->send(new ScheduleReminderMail($schedule));

            // Update reminder tracking
            $schedule->update([
                'last_reminder_sent_at' => now(),
            ]);

            // Also send in-app notification
            $notificationService = app(NotificationService::class);
            $scheduleTime = $schedule->scheduled_time 
                ? Carbon::parse($schedule->scheduled_time)->format('H:i')
                : 'all day';
            
            $notificationService->notifyScheduleReminder(
                $schedule->farm_id,
                $schedule->title,
                $scheduleTime,
                $schedule->assigned_to,
                [
                    'schedule_id' => $schedule->id,
                    'schedule_date' => $schedule->start_date->format('Y-m-d'),
                ]
            );

            return back()->with('success', 'Reminder email sent successfully to ' . $schedule->assignedTo->email);
        } catch (\Exception $e) {
            \Log::error('Failed to send schedule reminder', [
                'schedule_id' => $schedule->id,
                'error' => $e->getMessage(),
            ]);

            return back()->withErrors(['error' => 'Failed to send reminder: ' . $e->getMessage()]);
        }
    }

    public function edit(Schedule $schedule): Response
    {
        $users = \App\Models\User::whereHas('farms', function($query) {
            $query->where('farms.id', auth()->user()->current_farm_id);
        })->get(['id', 'name']);

        return Inertia::render('Schedules/Edit', [
            'schedule' => $schedule,
            'users' => $users,
        ]);
    }

    public function update(Request $request, Schedule $schedule)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'schedule_type' => 'required|in:task,feeding,irrigation,maintenance,harvest,other',
            'frequency' => 'required|in:daily,weekly,monthly,yearly,custom',
            'scheduled_time' => 'nullable',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'is_recurring' => 'boolean',
            'status' => 'required|in:active,paused,completed,cancelled',
            'assigned_to' => 'nullable|exists:users,id',
            'notes' => 'nullable|string',
            'reminder_hours_before' => 'nullable|integer|min:1|max:168', // Max 1 week
        ]);

        // Convert scheduled_time from datetime string to time format if provided
        if (isset($validated['scheduled_time']) && $validated['scheduled_time']) {
            try {
                // Try to parse as datetime and extract time
                $datetime = Carbon::parse($validated['scheduled_time']);
                $validated['scheduled_time'] = $datetime->format('H:i:s');
            } catch (\Exception $e) {
                // If parsing fails, try to extract time from string directly
                if (preg_match('/(\d{1,2}):(\d{2})/', $validated['scheduled_time'], $matches)) {
                    $validated['scheduled_time'] = sprintf('%02d:%02d:00', $matches[1], $matches[2]);
                } else {
                    $validated['scheduled_time'] = null;
                }
            }
        }

        // Set default reminder hours if not provided
        if (!isset($validated['reminder_hours_before'])) {
            $validated['reminder_hours_before'] = $schedule->reminder_hours_before ?? 24;
        }

        $schedule->update($validated);

        // Recalculate next reminder time if schedule details changed
        if ($schedule->assigned_to && $schedule->status === 'active') {
            $scheduleDateTime = Carbon::parse($schedule->start_date);
            if ($schedule->scheduled_time) {
                $timeParts = explode(':', $schedule->scheduled_time);
                $scheduleDateTime->setTime((int)$timeParts[0], (int)$timeParts[1], 0);
            }
            $schedule->update([
                'next_reminder_at' => $scheduleDateTime->copy()->subHours($schedule->reminder_hours_before),
            ]);
        }

        event(new DataUpdated($schedule->farm_id, 'schedule', ['id' => $schedule->id]));

        return redirect()->route('schedules.show', $schedule->id)
            ->with('success', 'Schedule updated successfully.');
    }

    public function destroy(Schedule $schedule)
    {
        $schedule->delete();

        return redirect()->route('schedules.index')
            ->with('success', 'Schedule deleted successfully.');
    }
}
