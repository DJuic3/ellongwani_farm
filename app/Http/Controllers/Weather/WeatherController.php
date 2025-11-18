<?php

namespace App\Http\Controllers\Weather;

use App\Http\Controllers\Controller;
use App\Models\WeatherRecord;
use App\Events\DataUpdated;
use App\Services\WeatherService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WeatherController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        // Fetch Midlands weather data (available even without farm)
        $weatherService = new WeatherService();
        $midlandsWeather = $weatherService->getMidlandsWeather();
        $midlandsForecast = $weatherService->getMidlandsForecast();

        // Convert wind direction if available
        if ($midlandsWeather && isset($midlandsWeather['wind_direction'])) {
            $midlandsWeather['wind_direction_cardinal'] = $weatherService->getWindDirection($midlandsWeather['wind_direction']);
        }

        if (!$farmId) {
            return Inertia::render('Weather/Index', [
                'noFarm' => true,
                'weatherRecords' => [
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
                'midlandsWeather' => $midlandsWeather,
                'midlandsForecast' => $midlandsForecast,
            ]);
        }
        
        $weatherRecords = WeatherRecord::where('farm_id', $farmId)
            ->latest('record_date')
            ->paginate(15);

        return Inertia::render('Weather/Index', [
            'weatherRecords' => $weatherRecords,
            'midlandsWeather' => $midlandsWeather,
            'midlandsForecast' => $midlandsForecast,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Weather/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'record_date' => 'required|date',
            'record_time' => 'nullable',
            'temperature' => 'nullable|numeric',
            'humidity' => 'nullable|numeric|min:0|max:100',
            'precipitation' => 'nullable|numeric|min:0',
            'wind_speed' => 'nullable|numeric|min:0',
            'wind_direction' => 'nullable|string|max:10',
            'solar_radiation' => 'nullable|numeric|min:0',
            'pressure' => 'nullable|numeric|min:0',
            'weather_condition' => 'nullable|in:sunny,cloudy,rainy,stormy,foggy,snowy',
            'notes' => 'nullable|string',
            'source' => 'nullable|string|max:255',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $weatherRecord = WeatherRecord::create($validated);

        event(new DataUpdated($farmId, 'weather', ['id' => $weatherRecord->id]));

        return redirect()->route('weather.show', $weatherRecord->id)
            ->with('success', 'Weather record created successfully.');
    }

    public function show(WeatherRecord $weatherRecord): Response
    {
        return Inertia::render('Weather/Show', [
            'weatherRecord' => $weatherRecord,
        ]);
    }

    public function edit(WeatherRecord $weatherRecord): Response
    {
        return Inertia::render('Weather/Edit', [
            'weatherRecord' => $weatherRecord,
        ]);
    }

    public function update(Request $request, WeatherRecord $weatherRecord)
    {
        $validated = $request->validate([
            'record_date' => 'required|date',
            'record_time' => 'nullable',
            'temperature' => 'nullable|numeric',
            'humidity' => 'nullable|numeric|min:0|max:100',
            'precipitation' => 'nullable|numeric|min:0',
            'wind_speed' => 'nullable|numeric|min:0',
            'wind_direction' => 'nullable|string|max:10',
            'solar_radiation' => 'nullable|numeric|min:0',
            'pressure' => 'nullable|numeric|min:0',
            'weather_condition' => 'nullable|in:sunny,cloudy,rainy,stormy,foggy,snowy',
            'notes' => 'nullable|string',
            'source' => 'nullable|string|max:255',
        ]);

        $weatherRecord->update($validated);

        event(new DataUpdated($weatherRecord->farm_id, 'weather', ['id' => $weatherRecord->id]));

        return redirect()->route('weather.show', $weatherRecord->id)
            ->with('success', 'Weather record updated successfully.');
    }

    public function destroy(WeatherRecord $weatherRecord)
    {
        $weatherRecord->delete();

        return redirect()->route('weather.index')
            ->with('success', 'Weather record deleted successfully.');
    }
}
