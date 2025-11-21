<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\TravelSubsistence;
use App\Models\Staff;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class TravelSubsistenceController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/TravelSubsistence/Index', [
                'noFarm' => true,
                'travelSubsistence' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['status', 'staff_id', 'type']);
        
        $query = TravelSubsistence::where('farm_id', $farmId)
            ->with(['staff', 'approver']);
        
        if ($filters['status'] ?? null) {
            $query->where('status', $filters['status']);
        }
        
        if ($filters['staff_id'] ?? null) {
            $query->where('staff_id', $filters['staff_id']);
        }
        
        if ($filters['type'] ?? null) {
            $query->where('type', $filters['type']);
        }
        
        $travelSubsistence = $query->latest('request_date')->paginate(15)->withQueryString();
        
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/TravelSubsistence/Index', [
            'travelSubsistence' => $travelSubsistence,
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
        
        return Inertia::render('Staff/TravelSubsistence/Create', [
            'staff' => $staff,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'type' => 'required|in:travel,subsistence',
            'destination' => 'nullable|string|max:255',
            'purpose' => 'required|string',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'daily_rate' => 'nullable|numeric|min:0',
            'total_amount' => 'nullable|numeric|min:0',
            'currency' => 'nullable|string|max:3',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $startDate = Carbon::parse($validated['start_date']);
        $endDate = Carbon::parse($validated['end_date']);
        $numberOfDays = $startDate->diffInDays($endDate) + 1;

        $validated['farm_id'] = $farmId;
        $validated['request_date'] = now();
        $validated['number_of_days'] = $numberOfDays;
        $validated['currency'] = $validated['currency'] ?? 'USD';
        
        // Calculate total if daily rate provided
        if ($validated['daily_rate'] && !$validated['total_amount']) {
            $validated['total_amount'] = $validated['daily_rate'] * $numberOfDays;
        }
        
        $validated['status'] = 'pending';
        
        $travelSubsistence = TravelSubsistence::create($validated);

        event(new DataUpdated($farmId, 'travel_subsistence', ['id' => $travelSubsistence->id]));

        return redirect()->route('travel-subsistence.show', $travelSubsistence->id)
            ->with('success', 'Travel/Subsistence request created successfully.');
    }

    public function show(TravelSubsistence $travelSubsistence): Response
    {
        $travelSubsistence->load(['staff', 'approver', 'farm']);
        
        return Inertia::render('Staff/TravelSubsistence/Show', [
            'travelSubsistence' => $travelSubsistence,
        ]);
    }

    public function edit(TravelSubsistence $travelSubsistence): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/TravelSubsistence/Edit', [
            'travelSubsistence' => $travelSubsistence,
            'staff' => $staff,
        ]);
    }

    public function update(Request $request, TravelSubsistence $travelSubsistence)
    {
        $validated = $request->validate([
            'type' => 'required|in:travel,subsistence',
            'destination' => 'nullable|string|max:255',
            'purpose' => 'required|string',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'daily_rate' => 'nullable|numeric|min:0',
            'total_amount' => 'nullable|numeric|min:0',
            'status' => 'required|in:pending,approved,rejected,paid,cancelled',
            'approval_date' => 'nullable|date',
            'payment_date' => 'nullable|date',
            'currency' => 'nullable|string|max:3',
            'notes' => 'nullable|string',
        ]);

        $startDate = Carbon::parse($validated['start_date']);
        $endDate = Carbon::parse($validated['end_date']);
        $validated['number_of_days'] = $startDate->diffInDays($endDate) + 1;

        if ($validated['daily_rate'] && !$validated['total_amount']) {
            $validated['total_amount'] = $validated['daily_rate'] * $validated['number_of_days'];
        }

        if ($validated['status'] === 'approved' && !$travelSubsistence->approval_date) {
            $validated['approval_date'] = now();
            $validated['approved_by'] = $request->user()->id;
        }

        $travelSubsistence->update($validated);

        event(new DataUpdated($travelSubsistence->farm_id, 'travel_subsistence', ['id' => $travelSubsistence->id]));

        return redirect()->route('travel-subsistence.show', $travelSubsistence->id)
            ->with('success', 'Travel/Subsistence request updated successfully.');
    }

    public function destroy(TravelSubsistence $travelSubsistence)
    {
        $travelSubsistence->delete();

        return redirect()->route('travel-subsistence.index')
            ->with('success', 'Travel/Subsistence request deleted successfully.');
    }
}
