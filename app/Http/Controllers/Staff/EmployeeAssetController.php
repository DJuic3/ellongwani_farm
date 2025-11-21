<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\EmployeeAsset;
use App\Models\Staff;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeAssetController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/EmployeeAssets/Index', [
                'noFarm' => true,
                'assets' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['status', 'staff_id', 'asset_type']);
        
        $query = EmployeeAsset::where('farm_id', $farmId)
            ->with(['staff', 'assignedBy']);
        
        if ($filters['status'] ?? null) {
            $query->where('status', $filters['status']);
        }
        
        if ($filters['staff_id'] ?? null) {
            $query->where('staff_id', $filters['staff_id']);
        }
        
        if ($filters['asset_type'] ?? null) {
            $query->where('asset_type', $filters['asset_type']);
        }
        
        $assets = $query->latest('assignment_date')->paginate(15)->withQueryString();
        
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/EmployeeAssets/Index', [
            'assets' => $assets,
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
        
        return Inertia::render('Staff/EmployeeAssets/Create', [
            'staff' => $staff,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'asset_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'serial_number' => 'nullable|string|max:255',
            'asset_type' => 'nullable|string|max:255',
            'assignment_date' => 'required|date',
            'condition' => 'required|in:excellent,good,fair,poor,damaged',
            'status' => 'required|in:assigned,returned,lost,damaged',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['assigned_by'] = $request->user()->id;
        
        $asset = EmployeeAsset::create($validated);

        event(new DataUpdated($farmId, 'employee_asset', ['id' => $asset->id]));

        return redirect()->route('employee-assets.show', $asset->id)
            ->with('success', 'Asset assigned successfully.');
    }

    public function show(EmployeeAsset $employeeAsset): Response
    {
        $employeeAsset->load(['staff', 'assignedBy', 'returnedTo', 'farm']);
        
        return Inertia::render('Staff/EmployeeAssets/Show', [
            'asset' => $employeeAsset,
        ]);
    }

    public function edit(EmployeeAsset $employeeAsset): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/EmployeeAssets/Edit', [
            'asset' => $employeeAsset,
            'staff' => $staff,
        ]);
    }

    public function update(Request $request, EmployeeAsset $employeeAsset)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'asset_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'serial_number' => 'nullable|string|max:255',
            'asset_type' => 'nullable|string|max:255',
            'assignment_date' => 'required|date',
            'return_date' => 'nullable|date|after_or_equal:assignment_date',
            'condition' => 'required|in:excellent,good,fair,poor,damaged',
            'status' => 'required|in:assigned,returned,lost,damaged',
            'notes' => 'nullable|string',
        ]);

        if ($validated['status'] === 'returned' && !$employeeAsset->return_date) {
            $validated['return_date'] = now();
            $validated['returned_to'] = $request->user()->id;
        }

        $employeeAsset->update($validated);

        event(new DataUpdated($employeeAsset->farm_id, 'employee_asset', ['id' => $employeeAsset->id]));

        return redirect()->route('employee-assets.show', $employeeAsset->id)
            ->with('success', 'Asset updated successfully.');
    }

    public function destroy(EmployeeAsset $employeeAsset)
    {
        $employeeAsset->delete();

        return redirect()->route('employee-assets.index')
            ->with('success', 'Asset record deleted successfully.');
    }
}
