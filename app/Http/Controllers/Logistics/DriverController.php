<?php

namespace App\Http\Controllers\Logistics;

use App\Http\Controllers\Controller;
use App\Services\LogisticsService;
use App\Models\Driver;
use App\Models\User;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DriverController extends Controller
{
    public function __construct(
        private LogisticsService $logisticsService
    ) {}

    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Logistics/Drivers/Index', [
                'noFarm' => true,
                'drivers' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['search', 'status']);
        
        $baseQuery = Driver::where('farm_id', $farmId);
        
        if (!empty($filters['search'])) {
            $baseQuery->where(function ($q) use ($filters) {
                $q->where('first_name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('last_name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('driver_number', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('license_number', 'like', '%' . $filters['search'] . '%');
            });
        }

        if (!empty($filters['status'])) {
            $baseQuery->where('status', $filters['status']);
        }
        
        $drivers = $baseQuery->latest()->paginate(15)->withQueryString();

        return Inertia::render('Logistics/Drivers/Index', [
            'drivers' => $drivers,
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        $farmId = request()->user()->current_farm_id;
        $users = $farmId ? User::whereHas('farms', function ($q) use ($farmId) {
            $q->where('farms.id', $farmId);
        })->get() : [];

        return Inertia::render('Logistics/Drivers/Create', [
            'users' => $users,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'nullable|exists:users,id',
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:255',
            'license_number' => 'required|string|max:255|unique:drivers,license_number',
            'license_type' => 'required|in:learner,provisional,full,commercial,heavy_vehicle',
            'license_expiry' => 'required|date',
            'date_of_birth' => 'nullable|date',
            'address' => 'nullable|string',
            'certifications' => 'nullable|array',
            'status' => 'required|in:active,suspended,inactive',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }
        
        $driver = $this->logisticsService->createDriver($validated, $farmId);

        event(new DataUpdated($farmId, 'driver', ['id' => $driver->id]));

        return redirect()->route('drivers.show', $driver->id)
            ->with('success', 'Driver created successfully.');
    }

    public function show(Driver $driver): Response
    {
        $driver->load(['user', 'shipments', 'routes']);

        return Inertia::render('Logistics/Drivers/Show', [
            'driver' => $driver,
        ]);
    }

    public function edit(Driver $driver): Response
    {
        $farmId = request()->user()->current_farm_id;
        $users = $farmId ? User::whereHas('farms', function ($q) use ($farmId) {
            $q->where('farms.id', $farmId);
        })->get() : [];

        return Inertia::render('Logistics/Drivers/Edit', [
            'driver' => $driver,
            'users' => $users,
        ]);
    }

    public function update(Request $request, Driver $driver)
    {
        $validated = $request->validate([
            'user_id' => 'nullable|exists:users,id',
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:255',
            'license_number' => 'required|string|max:255|unique:drivers,license_number,' . $driver->id,
            'license_type' => 'required|in:learner,provisional,full,commercial,heavy_vehicle',
            'license_expiry' => 'required|date',
            'date_of_birth' => 'nullable|date',
            'address' => 'nullable|string',
            'certifications' => 'nullable|array',
            'status' => 'required|in:active,suspended,inactive',
            'notes' => 'nullable|string',
        ]);

        $driver->update($validated);

        event(new DataUpdated($driver->farm_id, 'driver', ['id' => $driver->id]));

        return redirect()->route('drivers.show', $driver->id)
            ->with('success', 'Driver updated successfully.');
    }

    public function destroy(Driver $driver)
    {
        $driver->delete();

        return redirect()->route('drivers.index')
            ->with('success', 'Driver deleted successfully.');
    }
}
