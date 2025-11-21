<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\PerformanceAppraisal;
use App\Models\Staff;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PerformanceAppraisalController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/PerformanceAppraisals/Index', [
                'noFarm' => true,
                'appraisals' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['status', 'staff_id']);
        
        $query = PerformanceAppraisal::where('farm_id', $farmId)
            ->with(['staff', 'reviewer']);
        
        if ($filters['status'] ?? null) {
            $query->where('status', $filters['status']);
        }
        
        if ($filters['staff_id'] ?? null) {
            $query->where('staff_id', $filters['staff_id']);
        }
        
        $appraisals = $query->latest('period_start_date')->paginate(15)->withQueryString();
        
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/PerformanceAppraisals/Index', [
            'appraisals' => $appraisals,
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
        
        return Inertia::render('Staff/PerformanceAppraisals/Create', [
            'staff' => $staff,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'appraisal_period' => 'required|string|max:255',
            'period_start_date' => 'required|date',
            'period_end_date' => 'required|date|after_or_equal:period_start_date',
            'goals_set' => 'nullable|integer|min:0',
            'goals_achieved' => 'nullable|integer|min:0',
            'strengths' => 'nullable|string',
            'areas_for_improvement' => 'nullable|string',
            'development_plan' => 'nullable|string',
            'manager_comments' => 'nullable|string',
            'employee_comments' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['status'] = 'draft';
        $validated['goals_set'] = $validated['goals_set'] ?? 0;
        $validated['goals_achieved'] = $validated['goals_achieved'] ?? 0;
        
        $appraisal = PerformanceAppraisal::create($validated);

        event(new DataUpdated($farmId, 'performance_appraisal', ['id' => $appraisal->id]));

        return redirect()->route('performance-appraisals.show', $appraisal->id)
            ->with('success', 'Performance appraisal created successfully.');
    }

    public function show(PerformanceAppraisal $performanceAppraisal): Response
    {
        $performanceAppraisal->load(['staff', 'reviewer', 'farm']);
        
        return Inertia::render('Staff/PerformanceAppraisals/Show', [
            'appraisal' => $performanceAppraisal,
        ]);
    }

    public function edit(PerformanceAppraisal $performanceAppraisal): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/PerformanceAppraisals/Edit', [
            'appraisal' => $performanceAppraisal,
            'staff' => $staff,
        ]);
    }

    public function update(Request $request, PerformanceAppraisal $performanceAppraisal)
    {
        $validated = $request->validate([
            'appraisal_period' => 'required|string|max:255',
            'period_start_date' => 'required|date',
            'period_end_date' => 'required|date|after_or_equal:period_start_date',
            'overall_rating' => 'nullable|integer|min:1|max:5',
            'rating_description' => 'nullable|in:excellent,good,satisfactory,needs_improvement,unsatisfactory',
            'goals_set' => 'nullable|integer|min:0',
            'goals_achieved' => 'nullable|integer|min:0',
            'strengths' => 'nullable|string',
            'areas_for_improvement' => 'nullable|string',
            'development_plan' => 'nullable|string',
            'manager_comments' => 'nullable|string',
            'employee_comments' => 'nullable|string',
            'status' => 'required|in:draft,in_progress,completed,approved,cancelled',
            'review_date' => 'nullable|date',
            'completion_date' => 'nullable|date',
        ]);

        if ($validated['status'] === 'completed' && !$performanceAppraisal->completion_date) {
            $validated['completion_date'] = now();
        }

        if ($validated['status'] === 'approved' && !$performanceAppraisal->review_date) {
            $validated['review_date'] = now();
            $validated['reviewed_by'] = $request->user()->id;
        }

        $performanceAppraisal->update($validated);

        event(new DataUpdated($performanceAppraisal->farm_id, 'performance_appraisal', ['id' => $performanceAppraisal->id]));

        return redirect()->route('performance-appraisals.show', $performanceAppraisal->id)
            ->with('success', 'Performance appraisal updated successfully.');
    }

    public function destroy(PerformanceAppraisal $performanceAppraisal)
    {
        $performanceAppraisal->delete();

        return redirect()->route('performance-appraisals.index')
            ->with('success', 'Performance appraisal deleted successfully.');
    }
}
