<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\ExitClearance;
use App\Models\Staff;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExitClearanceController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/ExitClearances/Index', [
                'noFarm' => true,
                'exitClearances' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['status', 'staff_id', 'exit_type']);
        
        $query = ExitClearance::where('farm_id', $farmId)
            ->with(['staff', 'initiator', 'clearer']);
        
        if ($filters['status'] ?? null) {
            $query->where('status', $filters['status']);
        }
        
        if ($filters['staff_id'] ?? null) {
            $query->where('staff_id', $filters['staff_id']);
        }
        
        if ($filters['exit_type'] ?? null) {
            $query->where('exit_type', $filters['exit_type']);
        }
        
        $exitClearances = $query->latest('exit_date')->paginate(15)->withQueryString();
        
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/ExitClearances/Index', [
            'exitClearances' => $exitClearances,
            'staff' => $staff,
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)
            ->where('status', 'active')
            ->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/ExitClearances/Create', [
            'staff' => $staff,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'exit_date' => 'required|date',
            'exit_type' => 'required|in:resignation,termination,retirement,end_of_contract,other',
            'reason' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['status'] = 'initiated';
        $validated['initiated_by'] = $request->user()->id;
        
        $exitClearance = ExitClearance::create($validated);

        event(new DataUpdated($farmId, 'exit_clearance', ['id' => $exitClearance->id]));

        return redirect()->route('exit-clearances.show', $exitClearance->id)
            ->with('success', 'Exit clearance initiated successfully.');
    }

    public function show(ExitClearance $exitClearance): Response
    {
        $exitClearance->load(['staff', 'initiator', 'clearer', 'farm']);
        
        return Inertia::render('Staff/ExitClearances/Show', [
            'exitClearance' => $exitClearance,
        ]);
    }

    public function edit(ExitClearance $exitClearance): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/ExitClearances/Edit', [
            'exitClearance' => $exitClearance,
            'staff' => $staff,
        ]);
    }

    public function update(Request $request, ExitClearance $exitClearance)
    {
        $validated = $request->validate([
            'exit_date' => 'required|date',
            'exit_type' => 'required|in:resignation,termination,retirement,end_of_contract,other',
            'reason' => 'nullable|string',
            'asset_returned' => 'boolean',
            'asset_return_date' => 'nullable|date',
            'documents_handed_over' => 'boolean',
            'documents_handover_date' => 'nullable|date',
            'system_access_revoked' => 'boolean',
            'access_revoked_date' => 'nullable|date',
            'final_payment_processed' => 'boolean',
            'final_payment_date' => 'nullable|date',
            'exit_interview_completed' => 'boolean',
            'exit_interview_date' => 'nullable|date',
            'exit_interview_notes' => 'nullable|string',
            'status' => 'required|in:initiated,in_progress,completed,cancelled',
            'clearance_completion_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        // Auto-set dates when items are marked as completed
        if ($validated['asset_returned'] && !$exitClearance->asset_return_date) {
            $validated['asset_return_date'] = now();
        }
        if ($validated['documents_handed_over'] && !$exitClearance->documents_handover_date) {
            $validated['documents_handover_date'] = now();
        }
        if ($validated['system_access_revoked'] && !$exitClearance->access_revoked_date) {
            $validated['access_revoked_date'] = now();
        }
        if ($validated['final_payment_processed'] && !$exitClearance->final_payment_date) {
            $validated['final_payment_date'] = now();
        }
        if ($validated['exit_interview_completed'] && !$exitClearance->exit_interview_date) {
            $validated['exit_interview_date'] = now();
        }

        // Check if all items are completed
        if ($validated['asset_returned'] && $validated['documents_handed_over'] && 
            $validated['system_access_revoked'] && $validated['final_payment_processed'] && 
            $validated['exit_interview_completed'] && $validated['status'] !== 'completed') {
            $validated['status'] = 'completed';
            $validated['clearance_completion_date'] = now();
            $validated['cleared_by'] = $request->user()->id;
        }

        $exitClearance->update($validated);

        event(new DataUpdated($exitClearance->farm_id, 'exit_clearance', ['id' => $exitClearance->id]));

        return redirect()->route('exit-clearances.show', $exitClearance->id)
            ->with('success', 'Exit clearance updated successfully.');
    }

    public function destroy(ExitClearance $exitClearance)
    {
        $exitClearance->delete();

        return redirect()->route('exit-clearances.index')
            ->with('success', 'Exit clearance deleted successfully.');
    }
}
