<?php

namespace App\Http\Controllers\Tasks;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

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
        $schedule = Schedule::create($validated);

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
        ]);

        $schedule->update($validated);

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
