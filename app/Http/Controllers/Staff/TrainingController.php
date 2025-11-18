<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\StaffTrainingRecord;
use App\Models\Staff;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TrainingController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/Training/Index', [
                'noFarm' => true,
                'trainingRecords' => [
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
        
        $trainingRecords = StaffTrainingRecord::where('farm_id', $farmId)
            ->with('staff')
            ->latest('training_date')
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_records' => StaffTrainingRecord::where('farm_id', $farmId)->count(),
            'completed' => StaffTrainingRecord::where('farm_id', $farmId)->where('status', 'completed')->count(),
            'in_progress' => StaffTrainingRecord::where('farm_id', $farmId)->where('status', 'in_progress')->count(),
            'scheduled' => StaffTrainingRecord::where('farm_id', $farmId)->where('status', 'scheduled')->count(),
            'by_type' => StaffTrainingRecord::where('farm_id', $farmId)
                ->selectRaw('training_type, count(*) as count')
                ->groupBy('training_type')
                ->pluck('count', 'training_type')
                ->toArray(),
        ];

        return Inertia::render('Staff/Training/Index', [
            'trainingRecords' => $trainingRecords,
            'stats' => $stats,
        ]);
    }

    public function create(): Response
    {
        $farmId = request()->user()->current_farm_id;
        $staff = $farmId ? Staff::where('farm_id', $farmId)->where('status', 'active')->orderBy('first_name')->get() : [];

        return Inertia::render('Staff/Training/Create', [
            'staff' => $staff,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'training_title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'training_type' => 'required|in:onboarding,safety,technical,management,compliance,certification,other',
            'training_date' => 'required|date',
            'completion_date' => 'nullable|date|after_or_equal:training_date',
            'status' => 'required|in:scheduled,in_progress,completed,cancelled,failed',
            'provider' => 'nullable|string|max:255',
            'instructor' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'duration_hours' => 'nullable|integer|min:1',
            'cost' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'certification_required' => 'required|in:yes,no',
            'certification_number' => 'nullable|string|max:255',
            'certification_expiry_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['recorded_by'] = $request->user()->id;
        $trainingRecord = StaffTrainingRecord::create($validated);

        event(new DataUpdated($farmId, 'training', ['id' => $trainingRecord->id]));

        return redirect()->route('training.show', $trainingRecord->id)
            ->with('success', 'Training record created successfully.');
    }

    public function show(StaffTrainingRecord $training): Response
    {
        $training->load(['staff', 'recordedBy']);

        return Inertia::render('Staff/Training/Show', [
            'training' => $training,
        ]);
    }

    public function edit(StaffTrainingRecord $training): Response
    {
        $farmId = request()->user()->current_farm_id;
        $staff = $farmId ? Staff::where('farm_id', $farmId)->where('status', 'active')->orderBy('first_name')->get() : [];

        return Inertia::render('Staff/Training/Edit', [
            'training' => $training,
            'staff' => $staff,
        ]);
    }

    public function update(Request $request, StaffTrainingRecord $training)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'training_title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'training_type' => 'required|in:onboarding,safety,technical,management,compliance,certification,other',
            'training_date' => 'required|date',
            'completion_date' => 'nullable|date|after_or_equal:training_date',
            'status' => 'required|in:scheduled,in_progress,completed,cancelled,failed',
            'provider' => 'nullable|string|max:255',
            'instructor' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'duration_hours' => 'nullable|integer|min:1',
            'cost' => 'nullable|numeric|min:0',
            'currency' => 'required|string|size:3',
            'certification_required' => 'required|in:yes,no',
            'certification_number' => 'nullable|string|max:255',
            'certification_expiry_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $training->update($validated);

        event(new DataUpdated($training->farm_id, 'training', ['id' => $training->id]));

        return redirect()->route('training.show', $training->id)
            ->with('success', 'Training record updated successfully.');
    }

    public function destroy(StaffTrainingRecord $training)
    {
        $training->delete();

        return redirect()->route('training.index')
            ->with('success', 'Training record deleted successfully.');
    }
}
