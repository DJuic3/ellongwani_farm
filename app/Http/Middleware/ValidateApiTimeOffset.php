<?php

namespace App\Http\Middleware;

use App\Services\TimeOffsetService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ValidateApiTimeOffset
{
    /**
     * Handle an incoming request.
     * Validates time offset for API requests using Sanctum tokens
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Skip validation for login endpoint
        if ($request->is('api/v1/login')) {
            return $next($request);
        }

        // Skip if not authenticated via Sanctum
        if (!$request->user()) {
            return $next($request);
        }

        $clientTime = $request->header('X-Client-Time');

        // If no client time header, allow but log warning
        if (!$clientTime) {
            return $next($request);
        }

        $userId = $request->user()->id;
        
        if (!TimeOffsetService::validateOffset($userId, $clientTime)) {
            // Time manipulation detected - revoke token
            $request->user()->currentAccessToken()->delete();
            TimeOffsetService::clearOffset($userId);

            return response()->json([
                'success' => false,
                'message' => 'Time manipulation detected. Please synchronize your system clock.',
                'logout' => true,
            ], 401);
        }

        return $next($request);
    }
}
