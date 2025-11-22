<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WeatherRecord;
use App\Services\WeatherService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class WeatherController extends Controller
{
    /**
     * Get weather data including Midlands weather and farm records
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;

            // Get Midlands weather (available even without farm)
            $weatherService = new WeatherService();
            $midlandsWeather = $weatherService->getMidlandsWeather();
            $midlandsForecast = $weatherService->getMidlandsForecast();

            // Convert wind direction if available
            if ($midlandsWeather && isset($midlandsWeather['wind_direction'])) {
                $midlandsWeather['wind_direction_cardinal'] = $weatherService->getWindDirection($midlandsWeather['wind_direction']);
            }

            $data = [
                'midlands_weather' => $midlandsWeather,
                'midlands_forecast' => $midlandsForecast,
            ];

            // Get farm weather records if farm is selected
            if ($farmId) {
                $perPage = min($request->input('per_page', 15), 100);
                $weatherRecords = WeatherRecord::where('farm_id', $farmId)
                    ->latest('record_date')
                    ->latest('record_time')
                    ->paginate($perPage);

                $data['farm_records'] = $weatherRecords->map(function ($record) {
                    return [
                        'id' => $record->id,
                        'record_date' => $record->record_date?->toDateString(),
                        'record_time' => $record->record_time,
                        'temperature' => $record->temperature !== null ? (float) $record->temperature : null,
                        'humidity' => $record->humidity !== null ? (float) $record->humidity : null,
                        'precipitation' => $record->precipitation !== null ? (float) $record->precipitation : null,
                        'wind_speed' => $record->wind_speed !== null ? (float) $record->wind_speed : null,
                        'wind_direction' => $record->wind_direction,
                        'solar_radiation' => $record->solar_radiation !== null ? (float) $record->solar_radiation : null,
                        'pressure' => $record->pressure !== null ? (float) $record->pressure : null,
                        'weather_condition' => $record->weather_condition,
                        'notes' => $record->notes,
                        'source' => $record->source,
                        'created_at' => $record->created_at->toISOString(),
                        'updated_at' => $record->updated_at->toISOString(),
                    ];
                });

                $data['pagination'] = [
                    'current_page' => $weatherRecords->currentPage(),
                    'last_page' => $weatherRecords->lastPage(),
                    'per_page' => $weatherRecords->perPage(),
                    'total' => $weatherRecords->total(),
                    'from' => $weatherRecords->firstItem(),
                    'to' => $weatherRecords->lastItem(),
                ];
            }

            return response()->json([
                'success' => true,
                'data' => $data,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve weather data.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get single weather record
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $farmId = $request->user()->current_farm_id;

            if (!$farmId) {
                return response()->json([
                    'success' => false,
                    'message' => 'No farm selected.',
                ], 400);
            }

            $weatherRecord = WeatherRecord::where('farm_id', $farmId)->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $weatherRecord,
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Weather record not found.',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve weather record.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}

