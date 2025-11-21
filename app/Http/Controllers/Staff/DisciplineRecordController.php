<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\DisciplineRecord;
use App\Models\Staff;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DisciplineRecordController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/DisciplineRecords/Index', [
                'noFarm' => true,
                'disciplineRecords' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['staff_id', 'severity']);
        
        $query = DisciplineRecord::where('farm_id', $farmId)
            ->with(['staff', 'recorder', 'actionTakenBy']);
        
        if ($filters['staff_id'] ?? null) {
            $query->where('staff_id', $filters['staff_id']);
        }
        
        if ($filters['severity'] ?? null) {
            $query->where('severity', $filters['severity']);
        }
        
        $disciplineRecords = $query->latest('incident_date')->paginate(15)->withQueryString();
        
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/DisciplineRecords/Index', [
            'disciplineRecords' => $disciplineRecords,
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
        
        return Inertia::render('Staff/DisciplineRecords/Create', [
            'staff' => $staff,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'incident_date' => 'required|date',
            'incident_description' => 'required|string',
            'disciplinary_action' => 'required|string',
            'severity' => 'required|in:verbal_warning,written_warning,suspension,termination,other',
            'outcome' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;
        $validated['action_taken_by'] = $request->user()->id;
        
        $disciplineRecord = DisciplineRecord::create($validated);

        event(new DataUpdated($farmId, 'discipline_record', ['id' => $disciplineRecord->id]));

        return redirect()->route('discipline-records.show', $disciplineRecord->id)
            ->with('success', 'Discipline record created successfully.');
    }

    public function show(DisciplineRecord $disciplineRecord): Response
    {
        $disciplineRecord->load(['staff', 'recorder', 'actionTakenBy', 'farm']);
        
        return Inertia::render('Staff/DisciplineRecords/Show', [
            'disciplineRecord' => $disciplineRecord,
        ]);
    }

    public function edit(DisciplineRecord $disciplineRecord): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/DisciplineRecords/Edit', [
            'disciplineRecord' => $disciplineRecord,
            'staff' => $staff,
        ]);
    }

    public function update(Request $request, DisciplineRecord $disciplineRecord)
    {
        $validated = $request->validate([
            'incident_date' => 'required|date',
            'incident_description' => 'required|string',
            'disciplinary_action' => 'required|string',
            'severity' => 'required|in:verbal_warning,written_warning,suspension,termination,other',
            'outcome' => 'nullable|string',
            'action_taken_by' => 'nullable|exists:users,id',
            'notes' => 'nullable|string',
        ]);

        $disciplineRecord->update($validated);

        event(new DataUpdated($disciplineRecord->farm_id, 'discipline_record', ['id' => $disciplineRecord->id]));

        return redirect()->route('discipline-records.show', $disciplineRecord->id)
            ->with('success', 'Discipline record updated successfully.');
    }

    public function destroy(DisciplineRecord $disciplineRecord)
    {
        $disciplineRecord->delete();

        return redirect()->route('discipline-records.index')
            ->with('success', 'Discipline record deleted successfully.');
    }
}
