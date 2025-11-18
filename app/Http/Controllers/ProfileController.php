<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user()->load([
            'currentFarm',
            'farms',
            'roles',
            'staff.farm',
            'staff.position',
            'staff.department',
        ]);

        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $user instanceof MustVerifyEmail,
            'status' => session('status'),
            'userProfile' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'current_farm' => $user->currentFarm?->only(['id', 'name', 'location']),
                'farms' => $user->farms->map->only(['id', 'name', 'location']),
                'roles' => $user->roles->pluck('name'),
                'permissions' => $user->getAllPermissions()->pluck('name'),
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at,
                'email_verified_at' => $user->email_verified_at,
                'staff' => $user->staff ? [
                    'employee_id' => $user->staff->employee_id,
                    'first_name' => $user->staff->first_name,
                    'last_name' => $user->staff->last_name,
                    'email' => $user->staff->email,
                    'phone' => $user->staff->phone,
                    'employment_type' => $user->staff->employment_type,
                    'position' => $user->staff->position?->name,
                    'department' => $user->staff->department?->name,
                    'wage_type' => $user->staff->wage_type,
                    'wage_amount' => $user->staff->wage_amount,
                    'currency' => $user->staff->currency,
                    'status' => $user->staff->status,
                    'hire_date' => $user->staff->hire_date,
                    'notes' => $user->staff->notes,
                    'farm' => $user->staff->farm?->only(['id', 'name', 'location']),
                ] : null,
            ],
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        return Redirect::route('profile.edit');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
