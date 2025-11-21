<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\EmployeeEvent;
use App\Models\Staff;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeEventController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/EmployeeEvents/Index', [
                'noFarm' => true,
                'events' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['event_type', 'staff_id']);
        
        $query = EmployeeEvent::where('farm_id', $farmId)
            ->with(['staff', 'creator']);
        
        if ($filters['event_type'] ?? null) {
            $query->where('event_type', $filters['event_type']);
        }
        
        if ($filters['staff_id'] ?? null) {
            $query->where('staff_id', $filters['staff_id']);
        }
        
        $events = $query->latest('event_date')->paginate(15)->withQueryString();
        
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/EmployeeEvents/Index', [
            'events' => $events,
            'staff' => $staff,
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)
            ->where('status', 'active')
            ->get(['id', 'first_name', 'last_name', 'employee_id', 'date_of_birth']);
        
        return Inertia::render('Staff/EmployeeEvents/Create', [
            'staff' => $staff,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'nullable|exists:staff,id',
            'event_type' => 'required|in:birthday,anniversary,company_event,celebration,other',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'event_date' => 'required|date',
            'event_time' => 'nullable',
            'location' => 'nullable|string|max:255',
            'send_notification' => 'boolean',
            'notify_all_staff' => 'boolean',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['created_by'] = $request->user()->id;
        $validated['send_notification'] = $validated['send_notification'] ?? true;
        $validated['notify_all_staff'] = $validated['notify_all_staff'] ?? false;
        
        $event = EmployeeEvent::create($validated);

        event(new DataUpdated($farmId, 'employee_event', ['id' => $event->id]));

        return redirect()->route('employee-events.show', $event->id)
            ->with('success', 'Event created successfully.');
    }

    public function show(EmployeeEvent $employeeEvent): Response
    {
        $employeeEvent->load(['staff', 'creator', 'farm']);
        
        return Inertia::render('Staff/EmployeeEvents/Show', [
            'event' => $employeeEvent,
        ]);
    }

    public function edit(EmployeeEvent $employeeEvent): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/EmployeeEvents/Edit', [
            'event' => $employeeEvent,
            'staff' => $staff,
        ]);
    }

    public function update(Request $request, EmployeeEvent $employeeEvent)
    {
        $validated = $request->validate([
            'staff_id' => 'nullable|exists:staff,id',
            'event_type' => 'required|in:birthday,anniversary,company_event,celebration,other',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'event_date' => 'required|date',
            'event_time' => 'nullable',
            'location' => 'nullable|string|max:255',
            'send_notification' => 'boolean',
            'notify_all_staff' => 'boolean',
            'notes' => 'nullable|string',
        ]);

        $employeeEvent->update($validated);

        event(new DataUpdated($employeeEvent->farm_id, 'employee_event', ['id' => $employeeEvent->id]));

        return redirect()->route('employee-events.show', $employeeEvent->id)
            ->with('success', 'Event updated successfully.');
    }

    public function destroy(EmployeeEvent $employeeEvent)
    {
        $employeeEvent->delete();

        return redirect()->route('employee-events.index')
            ->with('success', 'Event deleted successfully.');
    }
}
