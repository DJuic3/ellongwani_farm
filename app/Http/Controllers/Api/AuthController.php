<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\TimeOffsetService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{

    /**
     * Login user and return API token
     */
    public function login(Request $request): JsonResponse
    {
        try {
            // Validate request
            $validator = Validator::make($request->all(), [
                'email' => ['required', 'string', 'email'],
                'password' => ['required', 'string'],
                'client_time' => ['required', 'string'],
                'device_name' => ['nullable', 'string', 'max:255'],
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors(),
                ], 422);
            }

            $credentials = $request->only('email', 'password');
            $clientTime = $request->input('client_time');
            $deviceName = $request->input('device_name', 'Mobile App');

            // Validate client time
            $clientTimestamp = strtotime($clientTime);
            if ($clientTimestamp === false) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid client time format. Please synchronize your system clock.',
                ], 422);
            }

            // Validate year range
            $clientYear = (int) date('Y', $clientTimestamp);
            $currentYear = (int) date('Y');
            if ($clientYear < 2020 || $clientYear > ($currentYear + 1)) {
                return response()->json([
                    'success' => false,
                    'message' => "System date is invalid (year: {$clientYear}). Please synchronize your system clock and try again.",
                ], 422);
            }

            // Validate time difference (5 minutes)
            $serverTimestamp = time();
            $offset = abs($serverTimestamp - $clientTimestamp);
            if ($offset > TimeOffsetService::MAX_LOGIN_OFFSET) {
                $minutes = ceil($offset / 60);
                return response()->json([
                    'success' => false,
                    'message' => "System time is too far from server time ({$minutes} minutes difference). Please synchronize your system clock and try again.",
                ], 422);
            }

            // Attempt authentication
            $user = User::where('email', $credentials['email'])->first();

            if (!$user || !Hash::check($credentials['password'], $user->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password.',
                ], 401);
            }

            // Check if user needs to change password (first-time login)
            if (!$user->password_changed_at) {
                return response()->json([
                    'success' => false,
                    'message' => 'Please change your password before logging in.',
                    'change_password_required' => true,
                ], 403);
            }

            // Store initial time offset
            TimeOffsetService::storeInitialOffset($user->id, $clientTime);

            // Load user relationships
            $user->loadMissing([
                'currentFarm:id,name,timezone,currency',
                'farms:id,name',
                'roles:id,name',
            ]);

            // Revoke existing tokens for this device (optional - for single device login)
            // $user->tokens()->where('name', $deviceName)->delete();

            // Create new API token
            $token = $user->createToken($deviceName, ['*'])->plainTextToken;

            // Get user's farms for selection
            $farms = $user->farms()->where('farm_user.is_active', true)->get([
                'farms.id',
                'farms.name',
                'farms.timezone',
                'farms.currency',
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Login successful',
                'data' => [
                    'user' => [
                        'id' => $user->id,
                        'name' => $user->name,
                        'email' => $user->email,
                        'current_farm_id' => $user->current_farm_id,
                        'roles' => $user->roles->pluck('name'),
                    ],
                    'current_farm' => $user->currentFarm,
                    'farms' => $farms,
                    'token' => $token,
                    'token_type' => 'Bearer',
                ],
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'An error occurred during login.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get authenticated user information
     */
    public function user(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->loadMissing([
            'currentFarm:id,name,timezone,currency',
            'farms:id,name',
            'roles:id,name',
        ]);

        $farms = $user->farms()->where('farm_user.is_active', true)->get([
            'farms.id',
            'farms.name',
            'farms.timezone',
            'farms.currency',
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'current_farm_id' => $user->current_farm_id,
                    'roles' => $user->roles->pluck('name'),
                ],
                'current_farm' => $user->currentFarm,
                'farms' => $farms,
            ],
        ]);
    }

    /**
     * Logout user (revoke current token)
     */
    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();

        // Clear time offset
        if ($user) {
            TimeOffsetService::clearOffset($user->id);
        }

        // Revoke current token
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully',
        ]);
    }

    /**
     * Logout from all devices (revoke all tokens)
     */
    public function logoutAll(Request $request): JsonResponse
    {
        $user = $request->user();

        // Clear time offset
        if ($user) {
            TimeOffsetService::clearOffset($user->id);
        }

        // Revoke all tokens
        $user->tokens()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logged out from all devices successfully',
        ]);
    }
}

