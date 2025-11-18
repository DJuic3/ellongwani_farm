<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Weather API Configuration
    |--------------------------------------------------------------------------
    |
    | Configuration for weather API services. Default coordinates are for
    | Midlands, Zimbabwe. You can override these via environment variables.
    |
    */

    'api_key' => env('WEATHER_API_KEY'),

    // Midlands, Zimbabwe coordinates (default)
    'midlands_lat' => env('WEATHER_MIDLANDS_LAT', -19.0),
    'midlands_lon' => env('WEATHER_MIDLANDS_LON', 29.0),

    // Cache duration in seconds (default: 10 minutes for current, 30 minutes for forecast)
    'cache_duration_current' => env('WEATHER_CACHE_DURATION_CURRENT', 600),
    'cache_duration_forecast' => env('WEATHER_CACHE_DURATION_FORECAST', 1800),

    // Number of forecast datapoints to request (3-hour blocks)
    'forecast_datapoints' => env('WEATHER_FORECAST_DATAPOINTS', 8),
];

