<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\OnboardingRecord;
use App\Models\Staff;
use App\Models\User;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OnboardingController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/Onboarding/Index', [
                'noFarm' => true,
                'onboarding' => [
                    'data' => [],
                    'current_page' => 1,
                    'total' => 0,
                ],
            ]);
        }
        
        $filters = $request->only(['status', 'step']);
        
        $query = OnboardingRecord::where('farm_id', $farmId)
            ->with(['staff', 'assignedTo']);
        
        if ($filters['status'] ?? null) {
            $query->where('status', $filters['status']);
        }
        
        if ($filters['step'] ?? null) {
            $query->where('step', $filters['step']);
        }
        
        $onboarding = $query->latest()->paginate(15)->withQueryString();
        
        return Inertia::render('Staff/Onboarding/Index', [
            'onboarding' => $onboarding,
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)
            ->where('status', 'active')
            ->get(['id', 'first_name', 'last_name', 'employee_id']);

        $users = User::whereHas('farms', function ($query) use ($farmId) {
                $query->where('farms.id', $farmId);
            })
            ->orderBy('name')
            ->get(['id', 'name', 'email']);
        
        return Inertia::render('Staff/Onboarding/Create', [
            'staff' => $staff,
            'users' => $users,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'step' => 'required|in:orientation,documents,equipment,training,completion',
            'assigned_to' => 'nullable|exists:users,id',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['status'] = 'in_progress';
        
        $onboarding = OnboardingRecord::create($validated);

        event(new DataUpdated($farmId, 'onboarding', ['id' => $onboarding->id]));

        return redirect()->route('onboarding.show', $onboarding->id)
            ->with('success', 'Onboarding record created successfully.');
    }

    public function show(OnboardingRecord $onboarding): Response
    {
        $onboarding->load(['staff', 'assignedTo', 'farm']);
        
        return Inertia::render('Staff/Onboarding/Show', [
            'onboarding' => $onboarding,
        ]);
    }

    public function edit(OnboardingRecord $onboarding): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        $users = User::whereHas('farms', function ($query) use ($farmId) {
                $query->where('farms.id', $farmId);
            })
            ->orderBy('name')
            ->get(['id', 'name', 'email']);
        
        return Inertia::render('Staff/Onboarding/Edit', [
            'onboarding' => $onboarding,
            'staff' => $staff,
            'users' => $users,
        ]);
    }

    public function update(Request $request, OnboardingRecord $onboarding)
    {
        $validated = $request->validate([
            'step' => 'required|in:orientation,documents,equipment,training,completion',
            'orientation_completed' => 'boolean',
            'documents_completed' => 'boolean',
            'equipment_completed' => 'boolean',
            'training_completed' => 'boolean',
            'completion_completed' => 'boolean',
            'status' => 'required|in:in_progress,completed,on_hold',
            'assigned_to' => 'nullable|exists:users,id',
            'notes' => 'nullable|string',
        ]);

        // Update completion dates if steps are marked as completed
        if ($validated['orientation_completed'] ?? false) {
            $validated['orientation_completed_at'] = now();
        }
        if ($validated['documents_completed'] ?? false) {
            $validated['documents_completed_at'] = now();
        }
        if ($validated['equipment_completed'] ?? false) {
            $validated['equipment_completed_at'] = now();
        }
        if ($validated['training_completed'] ?? false) {
            $validated['training_completed_at'] = now();
        }
        if ($validated['completion_completed'] ?? false) {
            $validated['completion_completed_at'] = now();
            $validated['completion_date'] = now();
            $validated['status'] = 'completed';
        }

        $onboarding->update($validated);

        event(new DataUpdated($onboarding->farm_id, 'onboarding', ['id' => $onboarding->id]));

        return redirect()->route('onboarding.show', $onboarding->id)
            ->with('success', 'Onboarding record updated successfully.');
    }

    public function destroy(OnboardingRecord $onboarding)
    {
        $onboarding->delete();

        return redirect()->route('onboarding.index')
            ->with('success', 'Onboarding record deleted successfully.');
    }
}
