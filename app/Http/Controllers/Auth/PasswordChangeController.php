<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\TimeOffsetService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class PasswordChangeController extends Controller
{
    /**
     * Display the password change view.
     */
    public function create(Request $request): Response|RedirectResponse
    {
        if (!$request->session()->has('password_change_user_id')) {
            return redirect()->route('login')->withErrors([
                'email' => 'Your password change session expired. Please login again.',
            ]);
        }

        return Inertia::render('Auth/ChangePassword');
    }

    /**
     * Handle an incoming password change request.
     */
    public function store(Request $request): RedirectResponse
    {
        $userId = (int) $request->session()->get('password_change_user_id', 0);
        $clientTime = $request->session()->get('password_change_client_time');
        $remember = (bool) $request->session()->get('password_change_remember', false);

        if (!$userId) {
            return redirect()->route('login')->withErrors([
                'email' => 'Your password change session expired. Please login again.',
            ]);
        }

        $request->validate([
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::find($userId);
        if (!$user) {
            $request->session()->forget(['password_change_user_id', 'password_change_client_time', 'password_change_remember']);
            return redirect()->route('login')->withErrors([
                'email' => 'Account not found. Please contact support.',
            ]);
        }

        // Update password
        $user->update([
            'password' => Hash::make($request->password),
            'password_changed_at' => now(),
        ]);

        $request->session()->forget(['password_change_user_id', 'password_change_client_time', 'password_change_remember']);

        auth()->login($user, $remember);
        $request->session()->regenerate();

        if ($clientTime) {
            TimeOffsetService::storeInitialOffset($user->id, $clientTime);
        }

        return redirect(route('dashboard', absolute: false))
            ->with('success', 'Password changed successfully.');
    }
}
