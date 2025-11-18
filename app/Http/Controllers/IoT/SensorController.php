<?php

namespace App\Http\Controllers\IoT;

use App\Http\Controllers\Controller;
use App\Models\IoTSensor;
use App\Models\SensorReading;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Str;

class SensorController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('IoTSensors/Index', [
                'noFarm' => true,
                'sensors' => [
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
        
        $sensors = IoTSensor::where('farm_id', $farmId)
            ->withCount('readings')
            ->latest()
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_sensors' => IoTSensor::where('farm_id', $farmId)->count(),
            'active_sensors' => IoTSensor::where('farm_id', $farmId)->where('status', 'active')->count(),
            'inactive_sensors' => IoTSensor::where('farm_id', $farmId)->where('status', 'inactive')->count(),
            'by_type' => IoTSensor::where('farm_id', $farmId)
                ->selectRaw('sensor_type, count(*) as count')
                ->groupBy('sensor_type')
                ->pluck('count', 'sensor_type')
                ->toArray(),
        ];

        return Inertia::render('IoTSensors/Index', [
            'sensors' => $sensors,
            'stats' => $stats,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('IoTSensors/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'sensor_type' => 'required|in:temperature,humidity,soil_moisture,water_level,ph,light,pressure,other',
            'location' => 'nullable|string|max:255',
            'api_endpoint' => 'nullable|url',
            'api_key' => 'nullable|string|max:255',
            'status' => 'required|in:active,inactive,maintenance,error',
            'reading_interval_minutes' => 'nullable|integer|min:1',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        // Auto-generate sensor ID
        $sensorId = 'SENSOR-' . strtoupper(Str::random(8));
        while (IoTSensor::where('sensor_id', $sensorId)->exists()) {
            $sensorId = 'SENSOR-' . strtoupper(Str::random(8));
        }

        $validated['farm_id'] = $farmId;
        $validated['sensor_id'] = $sensorId;
        $validated['reading_interval_minutes'] = $validated['reading_interval_minutes'] ?? 60;
        $sensor = IoTSensor::create($validated);

        event(new DataUpdated($farmId, 'sensor', ['id' => $sensor->id]));

        return redirect()->route('sensors.show', $sensor->id)
            ->with('success', 'Sensor created successfully.');
    }

    public function show(IoTSensor $sensor): Response
    {
        $sensor->load(['readings' => function ($query) {
            $query->latest('reading_timestamp')->limit(50);
        }]);

        return Inertia::render('IoTSensors/Show', [
            'sensor' => $sensor,
        ]);
    }

    public function edit(IoTSensor $sensor): Response
    {
        return Inertia::render('IoTSensors/Edit', [
            'sensor' => $sensor,
        ]);
    }

    public function update(Request $request, IoTSensor $sensor)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'sensor_type' => 'required|in:temperature,humidity,soil_moisture,water_level,ph,light,pressure,other',
            'location' => 'nullable|string|max:255',
            'api_endpoint' => 'nullable|url',
            'api_key' => 'nullable|string|max:255',
            'status' => 'required|in:active,inactive,maintenance,error',
            'reading_interval_minutes' => 'nullable|integer|min:1',
            'notes' => 'nullable|string',
        ]);

        $sensor->update($validated);

        event(new DataUpdated($sensor->farm_id, 'sensor', ['id' => $sensor->id]));

        return redirect()->route('sensors.show', $sensor->id)
            ->with('success', 'Sensor updated successfully.');
    }

    public function destroy(IoTSensor $sensor)
    {
        $sensor->delete();

        return redirect()->route('sensors.index')
            ->with('success', 'Sensor deleted successfully.');
    }
}
