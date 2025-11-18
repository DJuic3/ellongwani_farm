<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\AttendanceRecord;
use App\Models\Staff;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/Attendance/Index', [
                'noFarm' => true,
                'attendance' => [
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
        
        $attendance = AttendanceRecord::where('farm_id', $farmId)
            ->with(['staff', 'recordedBy'])
            ->latest('attendance_date')
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_records' => AttendanceRecord::where('farm_id', $farmId)->count(),
            'present' => AttendanceRecord::where('farm_id', $farmId)->where('status', 'present')->count(),
            'absent' => AttendanceRecord::where('farm_id', $farmId)->where('status', 'absent')->count(),
            'late' => AttendanceRecord::where('farm_id', $farmId)->where('status', 'late')->count(),
            'recent_records' => AttendanceRecord::where('farm_id', $farmId)
                ->where('attendance_date', '>=', now()->subDays(30))
                ->count(),
        ];

        return Inertia::render('Staff/Attendance/Index', [
            'attendance' => $attendance,
            'stats' => $stats,
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('attendance.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Staff/Attendance/Create', [
            'staff' => Staff::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'attendance_date' => 'required|date',
            'check_in_time' => 'nullable',
            'check_out_time' => 'nullable',
            'hours_worked' => 'nullable|numeric|min:0',
            'status' => 'required|in:present,absent,late,half_day,leave',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;
        $attendance = AttendanceRecord::create($validated);

        event(new DataUpdated($farmId, 'attendance', ['id' => $attendance->id]));

        return redirect()->route('attendance.show', $attendance->id)
            ->with('success', 'Attendance record created successfully.');
    }

    public function show(AttendanceRecord $attendance): Response
    {
        $attendance->load(['staff', 'recordedBy']);

        return Inertia::render('Staff/Attendance/Show', [
            'attendance' => $attendance,
        ]);
    }

    public function edit(AttendanceRecord $attendance): Response
    {
        $attendance->load('staff');
        
        return Inertia::render('Staff/Attendance/Edit', [
            'attendance' => $attendance,
            'staff' => Staff::where('farm_id', $attendance->farm_id)->get(),
        ]);
    }

    public function update(Request $request, AttendanceRecord $attendance)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'attendance_date' => 'required|date',
            'check_in_time' => 'nullable',
            'check_out_time' => 'nullable',
            'hours_worked' => 'nullable|numeric|min:0',
            'status' => 'required|in:present,absent,late,half_day,leave',
            'notes' => 'nullable|string',
        ]);

        $attendance->update($validated);

        event(new DataUpdated($attendance->farm_id, 'attendance', ['id' => $attendance->id]));

        return redirect()->route('attendance.show', $attendance->id)
            ->with('success', 'Attendance record updated successfully.');
    }

    public function destroy(AttendanceRecord $attendance)
    {
        $attendance->delete();

        return redirect()->route('attendance.index')
            ->with('success', 'Attendance record deleted successfully.');
    }
}
