<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;
use Carbon\Carbon;

class WeatherService
{
    /**
     * Fetch current weather for Midlands region
     * Using coordinates for Midlands, Zimbabwe (approximately -19.0, 29.0)
     * Can be configured via environment variables
     */
    public function getMidlandsWeather(): ?array
    {
        try {
            // Get coordinates from config or use default (Midlands, Zimbabwe)
            $lat = config('weather.midlands_lat', -19.0);
            $lon = config('weather.midlands_lon', 29.0);
            $apiKey = config('weather.api_key', env('WEATHER_API_KEY'));

            // If no API key, return null (graceful degradation)
            if (!$apiKey) {
                return null;
            }

            // Cache for configured duration to avoid excessive API calls
            $cacheDuration = config('weather.cache_duration_current', 600);
            return Cache::remember("midlands_weather_{$lat}_{$lon}", $cacheDuration, function () use ($lat, $lon, $apiKey) {
                $response = Http::get('https://api.openweathermap.org/data/2.5/weather', [
                    'lat' => $lat,
                    'lon' => $lon,
                    'appid' => $apiKey,
                    'units' => 'metric', // Use Celsius
                ]);

                if ($response->successful()) {
                    $data = $response->json();
                    
                    $apiCondition = $data['weather'][0]['main'] ?? 'Clear';
                    
                    return [
                        'temperature' => round($data['main']['temp'], 1),
                        'feels_like' => round($data['main']['feels_like'], 1),
                        'humidity' => $data['main']['humidity'],
                        'pressure' => $data['main']['pressure'],
                        'wind_speed' => round($data['wind']['speed'] * 3.6, 1), // Convert m/s to km/h
                        'wind_direction' => $data['wind']['deg'] ?? null,
                        'weather_condition' => $this->mapWeatherCondition($apiCondition) ?? 'cloudy',
                        'weather_description' => $data['weather'][0]['description'],
                        'visibility' => isset($data['visibility']) ? round($data['visibility'] / 1000, 1) : null, // Convert to km
                        'clouds' => $data['clouds']['all'] ?? null,
                        'sunrise' => isset($data['sys']['sunrise']) ? Carbon::createFromTimestamp($data['sys']['sunrise'], 'UTC')->setTimezone('UTC')->addSeconds($data['timezone'] ?? 0)->format('H:i') : null,
                        'sunset' => isset($data['sys']['sunset']) ? Carbon::createFromTimestamp($data['sys']['sunset'], 'UTC')->setTimezone('UTC')->addSeconds($data['timezone'] ?? 0)->format('H:i') : null,
                        'location' => $data['name'] ?? 'Midlands Region',
                        'country' => $data['sys']['country'] ?? null,
                        'updated_at' => now()->toDateTimeString(),
                    ];
                }

                return null;
            });
        } catch (\Exception $e) {
            Log::error('Weather API Error: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Get weather forecast for the next few days
     */
    public function getMidlandsForecast(int $count = 5): ?array
    {
        return $this->getForecastForCoordinates(null, null, $count);
    }

    /**
     * Get forecast for provided coordinates (falls back to Midlands defaults).
     */
    public function getForecastForCoordinates(?float $lat, ?float $lon, int $count = 5): ?array
    {
        try {
            $lat ??= (float) config('weather.midlands_lat', -19.0);
            $lon ??= (float) config('weather.midlands_lon', 29.0);
            $apiKey = config('weather.api_key', env('WEATHER_API_KEY'));

            if (!$apiKey) {
                return null;
            }

            $cacheDuration = config('weather.cache_duration_forecast', 1800);
            $cacheKey = sprintf('forecast_%s_%s_%s', $lat, $lon, $count);

            return Cache::remember($cacheKey, $cacheDuration, function () use ($lat, $lon, $apiKey, $count) {
                $response = Http::get('https://api.openweathermap.org/data/2.5/forecast', [
                    'lat' => $lat,
                    'lon' => $lon,
                    'appid' => $apiKey,
                    'units' => 'metric',
                    'cnt' => $count,
                ]);

                if ($response->successful()) {
                    $data = $response->json();
                    $forecasts = [];

                    foreach ($data['list'] as $item) {
                        $apiCondition = $item['weather'][0]['main'] ?? 'Clear';
                        
                        $forecasts[] = [
                            'datetime' => date('Y-m-d H:i', $item['dt']),
                            'temperature' => round($item['main']['temp'], 1),
                            'feels_like' => round($item['main']['feels_like'], 1),
                            'humidity' => $item['main']['humidity'],
                            'pressure' => $item['main']['pressure'],
                            'wind_speed' => round($item['wind']['speed'] * 3.6, 1),
                            'weather_condition' => $this->mapWeatherCondition($apiCondition) ?? 'cloudy',
                            'weather_description' => $item['weather'][0]['description'],
                            'precipitation' => isset($item['rain']['3h']) ? round($item['rain']['3h'], 1) : 0,
                            'clouds' => $item['clouds']['all'] ?? null,
                        ];
                    }

                    return $forecasts;
                }

                return null;
            });
        } catch (\Exception $e) {
            Log::error('Weather Forecast API Error: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Convert wind direction degrees to cardinal direction
     */
    public function getWindDirection($degrees): ?string
    {
        if ($degrees === null) {
            return null;
        }

        $directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
        return $directions[round($degrees / 22.5) % 16];
    }

    /**
     * Map OpenWeatherMap API condition to database enum value
     * 
     * @param string $apiCondition The condition from API (e.g., "Clear", "Clouds", "Rain")
     * @return string|null The mapped enum value or null
     */
    public function mapWeatherCondition(string $apiCondition): ?string
    {
        $condition = strtolower(trim($apiCondition));
        
        $mapping = [
            'clear' => 'sunny',
            'clouds' => 'cloudy',
            'cloud' => 'cloudy',
            'rain' => 'rainy',
            'drizzle' => 'rainy',
            'thunderstorm' => 'stormy',
            'storm' => 'stormy',
            'squall' => 'stormy',
            'tornado' => 'stormy',
            'fog' => 'foggy',
            'mist' => 'foggy',
            'haze' => 'foggy',
            'snow' => 'snowy',
        ];

        return $mapping[$condition] ?? null;
    }
}

