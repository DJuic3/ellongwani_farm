<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Farm;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['nullable', 'confirmed', Rules\Password::defaults()],
        ]);

        // Get or create a default farm
        $farm = Farm::first();
        if (!$farm) {
            $farm = Farm::create([
                'name' => 'Default Farm',
                'email' => $request->email,
                'currency' => 'USD',
                'unit_system' => 'metric',
                'timezone' => 'UTC',
                'is_active' => true,
            ]);
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password ?? 'password'),
            'current_farm_id' => $farm->id,
            'password_changed_at' => $request->password ? now() : null,
        ]);

        // Assign user to farm
        $user->farms()->attach($farm->id, ['is_active' => true]);

        event(new Registered($user));

        Auth::login($user);

        // Redirect to password change if using default password
        if (!$request->password) {
            return redirect(route('password.change', absolute: false));
        }

        return redirect(route('dashboard', absolute: false));
    }
}
