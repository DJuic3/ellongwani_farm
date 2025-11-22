<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\LeaveRecord;
use App\Models\Staff;
use App\Services\NotificationService;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LeaveController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/Leave/Index', [
                'noFarm' => true,
                'leaveRecords' => [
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
        
        $leaveRecords = LeaveRecord::where('farm_id', $farmId)
            ->with(['staff', 'approvedBy'])
            ->latest('start_date')
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_records' => LeaveRecord::where('farm_id', $farmId)->count(),
            'pending' => LeaveRecord::where('farm_id', $farmId)->where('status', 'pending')->count(),
            'approved' => LeaveRecord::where('farm_id', $farmId)->where('status', 'approved')->count(),
            'rejected' => LeaveRecord::where('farm_id', $farmId)->where('status', 'rejected')->count(),
            'by_type' => LeaveRecord::where('farm_id', $farmId)
                ->selectRaw('leave_type, count(*) as count')
                ->groupBy('leave_type')
                ->pluck('count', 'leave_type')
                ->toArray(),
        ];

        return Inertia::render('Staff/Leave/Index', [
            'leaveRecords' => $leaveRecords,
            'stats' => $stats,
        ]);
    }

    public function create(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return redirect()->route('leave.index')
                ->with('error', 'Please select a farm first.');
        }

        return Inertia::render('Staff/Leave/Create', [
            'staff' => Staff::where('farm_id', $farmId)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'leave_type' => 'required|in:vacation,sick,personal,maternity,paternity,unpaid,other',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'days_requested' => 'required|integer|min:1',
            'status' => 'required|in:pending,approved,rejected,cancelled',
            'reason' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        
        // Auto-approve if user has permission
        if ($request->user()->can('approve leave')) {
            $validated['approved_by'] = $request->user()->id;
            $validated['approved_at'] = now();
        }
        
        $leaveRecord = LeaveRecord::create($validated);
        $leaveRecord->load('staff');

        // Send notification for new leave request
        $notificationService = app(\App\Services\NotificationService::class);
        $staffName = $leaveRecord->staff->first_name . ' ' . $leaveRecord->staff->last_name;
        $notificationService->notifyNewLeave(
            $farmId,
            $staffName,
            ucfirst(str_replace('_', ' ', $leaveRecord->leave_type)),
            $leaveRecord->start_date->format('Y-m-d'),
            $leaveRecord->end_date->format('Y-m-d'),
            $request->user()->id
        );

        event(new DataUpdated($farmId, 'leave', ['id' => $leaveRecord->id]));

        return redirect()->route('leave.show', $leaveRecord->id)
            ->with('success', 'Leave record created successfully.');
    }

    public function show(LeaveRecord $leaveRecord): Response
    {
        $leaveRecord->load(['staff', 'approvedBy']);

        return Inertia::render('Staff/Leave/Show', [
            'leaveRecord' => $leaveRecord,
        ]);
    }

    public function edit(LeaveRecord $leaveRecord): Response
    {
        $leaveRecord->load('staff');
        
        return Inertia::render('Staff/Leave/Edit', [
            'leaveRecord' => $leaveRecord,
            'staff' => Staff::where('farm_id', $leaveRecord->farm_id)->get(),
        ]);
    }

    public function update(Request $request, LeaveRecord $leaveRecord)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'leave_type' => 'required|in:vacation,sick,personal,maternity,paternity,unpaid,other',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'days_requested' => 'required|integer|min:1',
            'status' => 'required|in:pending,approved,rejected,cancelled',
            'reason' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        // Handle approval
        if ($validated['status'] === 'approved' && !$leaveRecord->approved_by) {
            $validated['approved_by'] = $request->user()->id;
            $validated['approved_at'] = now();
        }

        $leaveRecord->update($validated);

        event(new DataUpdated($leaveRecord->farm_id, 'leave', ['id' => $leaveRecord->id]));

        return redirect()->route('leave.show', $leaveRecord->id)
            ->with('success', 'Leave record updated successfully.');
    }

    public function destroy(LeaveRecord $leaveRecord)
    {
        $leaveRecord->delete();

        return redirect()->route('leave.index')
            ->with('success', 'Leave record deleted successfully.');
    }
}
