<?php

namespace App\Console\Commands;

use App\Models\Farm;
use App\Models\WeatherRecord;
use App\Services\WeatherService;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class SyncWeatherForecast extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'weather:sync-forecast';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Store daily weather forecast entries as weather records for each farm.';

    public function __construct(private WeatherService $weatherService)
    {
        parent::__construct();
    }

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $farms = Farm::where('is_active', true)->get();

        if ($farms->isEmpty()) {
            $this->warn('No active farms found. Nothing to sync.');
            return self::SUCCESS;
        }

        $timezone = config('app.timezone');
        $today = now($timezone)->startOfDay();
        $count = (int) config('weather.forecast_datapoints', 8);

        foreach ($farms as $farm) {
            $lat = $farm->latitude ? (float) $farm->latitude : null;
            $lon = $farm->longitude ? (float) $farm->longitude : null;

            try {
                $forecasts = $this->weatherService->getForecastForCoordinates($lat, $lon, $count);
            } catch (\Throwable $exception) {
                Log::error("Failed to fetch forecast for farm {$farm->id}: {$exception->getMessage()}");
                $this->error("Unable to retrieve forecast for {$farm->name}");
                continue;
            }

            if (!$forecasts) {
                $this->warn("No forecast data for {$farm->name}");
                continue;
            }

            $synced = 0;

            foreach ($forecasts as $item) {
                $timestamp = Carbon::parse($item['datetime'], $timezone);

                if (!$timestamp->isSameDay($today)) {
                    continue;
                }

                // Map weather condition to enum value if needed
                $weatherCondition = $item['weather_condition'] ?? null;
                if ($weatherCondition && !in_array($weatherCondition, ['sunny', 'cloudy', 'rainy', 'stormy', 'foggy', 'snowy'])) {
                    $weatherCondition = $this->weatherService->mapWeatherCondition($weatherCondition) ?? 'cloudy';
                }

                WeatherRecord::updateOrCreate(
                    [
                        'farm_id' => $farm->id,
                        'record_date' => $timestamp->toDateString(),
                        'record_time' => $timestamp->format('H:i:s'),
                        'source' => 'forecast',
                    ],
                    [
                        'temperature' => $item['temperature'],
                        'humidity' => $item['humidity'],
                        'pressure' => $item['pressure'] ?? null,
                        'precipitation' => $item['precipitation'] ?? 0,
                        'wind_speed' => $item['wind_speed'] ?? null,
                        'weather_condition' => $weatherCondition,
                        'notes' => ucfirst($item['weather_description'] ?? ''),
                    ]
                );

                $synced++;
            }

            $this->info("Synced {$synced} forecast entries for {$farm->name}");
        }

        return self::SUCCESS;
    }
}

