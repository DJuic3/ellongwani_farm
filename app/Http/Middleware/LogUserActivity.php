<?php

namespace App\Http\Middleware;

use App\Models\UserActivityLog;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class LogUserActivity
{
    /**
     * @var array<int, string>
     */
    private array $sensitiveFields = [
        'password',
        'password_confirmation',
        'current_password',
        'token',
        'remember_token',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        return $next($request);
    }

    public function terminate(Request $request, Response $response): void
    {
        $user = $request->user();
        if (!$user) {
            return;
        }

        $route = $request->route();
        $routeName = is_object($route) ? $route->getName() : null;
        $method = strtoupper($request->method());
        $action = $routeName ?: $method . ' ' . $request->path();

        try {
            UserActivityLog::create([
                'user_id' => $user->id,
                'farm_id' => $user->current_farm_id,
                'action' => $action,
                'method' => $method,
                'path' => $request->path(),
                'route_name' => $routeName,
                'status_code' => $response->getStatusCode(),
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
                'request_data' => $this->sanitizeRequestData($request),
            ]);
        } catch (\Throwable $e) {
            // Never block core business operations if logging fails.
            Log::warning('Failed to persist user activity log.', [
                'route' => $routeName,
                'path' => $request->path(),
                'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function sanitizeRequestData(Request $request): array
    {
        $payload = array_merge($request->query(), $request->except($this->sensitiveFields));

        foreach ($this->sensitiveFields as $field) {
            if (array_key_exists($field, $payload)) {
                $payload[$field] = '[FILTERED]';
            }
        }

        return $payload;
    }
}

