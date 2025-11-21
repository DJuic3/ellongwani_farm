<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\SalaryLog;
use App\Models\Staff;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SalaryLogController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/SalaryLogs/Index', [
                'noFarm' => true,
                'salaryLogs' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['status', 'staff_id']);
        
        $query = SalaryLog::where('farm_id', $farmId)
            ->with(['staff', 'approver']);
        
        if ($filters['status'] ?? null) {
            $query->where('status', $filters['status']);
        }
        
        if ($filters['staff_id'] ?? null) {
            $query->where('staff_id', $filters['staff_id']);
        }
        
        $salaryLogs = $query->latest('effective_date')->paginate(15)->withQueryString();
        
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/SalaryLogs/Index', [
            'salaryLogs' => $salaryLogs,
            'staff' => $staff,
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)
            ->where('status', 'active')
            ->get(['id', 'first_name', 'last_name', 'employee_id', 'wage_amount']);
        
        return Inertia::render('Staff/SalaryLogs/Create', [
            'staff' => $staff,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'base_salary' => 'required|numeric|min:0',
            'adjustment_amount' => 'nullable|numeric',
            'adjustment_type' => 'nullable|in:increase,decrease,promotion,demotion,other',
            'adjustment_reason' => 'nullable|string',
            'effective_date' => 'required|date',
            'currency' => 'nullable|string|max:3',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        // Get previous salary
        $previousSalary = SalaryLog::where('staff_id', $validated['staff_id'])
            ->where('status', 'active')
            ->latest('effective_date')
            ->first();

        $validated['farm_id'] = $farmId;
        $validated['previous_salary'] = $previousSalary?->base_salary ?? 0;
        $validated['adjustment_amount'] = $validated['adjustment_amount'] ?? 0;
        $validated['status'] = 'draft';
        $validated['currency'] = $validated['currency'] ?? 'USD';
        
        $salaryLog = SalaryLog::create($validated);

        event(new DataUpdated($farmId, 'salary_log', ['id' => $salaryLog->id]));

        return redirect()->route('salary-logs.show', $salaryLog->id)
            ->with('success', 'Salary log created successfully.');
    }

    public function show(SalaryLog $salaryLog): Response
    {
        $salaryLog->load(['staff', 'approver', 'farm']);
        
        return Inertia::render('Staff/SalaryLogs/Show', [
            'salaryLog' => $salaryLog,
        ]);
    }

    public function edit(SalaryLog $salaryLog): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/SalaryLogs/Edit', [
            'salaryLog' => $salaryLog,
            'staff' => $staff,
        ]);
    }

    public function update(Request $request, SalaryLog $salaryLog)
    {
        $validated = $request->validate([
            'base_salary' => 'required|numeric|min:0',
            'adjustment_amount' => 'nullable|numeric',
            'adjustment_type' => 'nullable|in:increase,decrease,promotion,demotion,other',
            'adjustment_reason' => 'nullable|string',
            'effective_date' => 'required|date',
            'status' => 'required|in:draft,pending_approval,approved,rejected,active',
            'currency' => 'nullable|string|max:3',
            'notes' => 'nullable|string',
        ]);

        if ($validated['status'] === 'approved' && !$salaryLog->approved_at) {
            $validated['approved_at'] = now();
            $validated['approved_by'] = $request->user()->id;
        }

        $salaryLog->update($validated);

        event(new DataUpdated($salaryLog->farm_id, 'salary_log', ['id' => $salaryLog->id]));

        return redirect()->route('salary-logs.show', $salaryLog->id)
            ->with('success', 'Salary log updated successfully.');
    }

    public function destroy(SalaryLog $salaryLog)
    {
        $salaryLog->delete();

        return redirect()->route('salary-logs.index')
            ->with('success', 'Salary log deleted successfully.');
    }
}
