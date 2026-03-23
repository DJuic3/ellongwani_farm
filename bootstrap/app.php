<?php

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Trust reverse proxies/load balancers so HTTPS and forwarded headers are
        // interpreted correctly for session/cookie handling in production/tunnels.
        $middleware->trustProxies(at: '*');

        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
            \App\Http\Middleware\ValidateTimeOffset::class,
        ]);

        $middleware->alias([
            'password.changed' => \App\Http\Middleware\EnsurePasswordChanged::class,
            'activity.log' => \App\Http\Middleware\LogUserActivity::class,
            'admin.only' => \App\Http\Middleware\EnsureAdmin::class,
        ]);
    })
    ->withSchedule(function (Schedule $schedule): void {
        $schedule->command('weather:sync-forecast')->dailyAt('04:00');
        // Send schedule reminders every hour (1 hour before scheduled time)
        $schedule->command('schedules:send-reminders', ['--hours=1'])->hourly();
        // Send notifications when schedule time is reached (every minute)
        $schedule->command('schedules:send-notifications')->everyMinute();
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
