<?php

namespace App\Http\Middleware;

use App\Services\TimeOffsetService;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class ValidateTimeOffset
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Skip validation for API routes (they use Sanctum tokens, handled separately)
        if ($request->is('api/*')) {
            return $next($request);
        }

        // Skip validation for unauthenticated requests
        if (!Auth::check()) {
            return $next($request);
        }

        // Skip validation for login/logout routes
        if ($request->routeIs('login') || $request->routeIs('logout')) {
            return $next($request);
        }

        $clientTime = $request->header('X-Client-Time');

        // If no client time header, allow but log warning
        if (!$clientTime) {
            return $next($request);
        }

        $userId = Auth::id();
        
        if (!TimeOffsetService::validateOffset($userId, $clientTime)) {
            // Time manipulation detected - logout user
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            // Clear stored offset
            TimeOffsetService::clearOffset($userId);

            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Time manipulation detected. Please synchronize your system clock.',
                    'logout' => true,
                ], 401);
            }

            return redirect()->route('login')->withErrors([
                'time' => 'Time manipulation detected. Please synchronize your system clock and try again.',
            ]);
        }

        return $next($request);
    }
}
