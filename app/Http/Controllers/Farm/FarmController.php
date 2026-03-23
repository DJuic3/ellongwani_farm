<?php

namespace App\Http\Controllers\Farm;

use App\Http\Controllers\Controller;
use App\Models\Farm;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FarmController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        if (!$user) {
            abort(401);
        }

        $farms = $user->farms()
            ->withPivot(['is_active'])
            ->orderBy('name')
            ->get([
                'farms.id',
                'farms.name',
                'farms.email',
                'farms.phone',
                'farms.city',
                'farms.country',
                'farms.timezone',
                'farms.currency',
                'farms.unit_system',
                'farms.is_active',
            ]);

        return Inertia::render('Farm/Index', [
            'farms' => $farms,
            'currentFarmId' => $user->current_farm_id,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Farm/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'country' => ['nullable', 'string', 'max:100'],
            'timezone' => ['required', 'string', 'max:100'],
            'currency' => ['required', 'string', 'size:3'],
            'unit_system' => ['required', 'in:metric,imperial'],
        ]);

        $user = $request->user();
        if (!$user) {
            abort(401);
        }

        $farm = Farm::create([
            ...$data,
            'currency' => strtoupper($data['currency']),
            'is_active' => true,
        ]);

        $user->farms()->syncWithoutDetaching([
            $farm->id => [
                'is_active' => true,
                'permissions' => null,
            ],
        ]);

        $user->forceFill(['current_farm_id' => $farm->id])->save();

        return redirect()->route('dashboard')->with('success', 'Farm created successfully.');
    }

    public function edit(Request $request, Farm $farm): Response
    {
        $user = $request->user();
        if (!$user) {
            abort(401);
        }

        $this->ensureUserHasFarmAccess($user->id, $farm);

        return Inertia::render('Farm/Edit', [
            'farm' => $farm,
        ]);
    }

    public function update(Request $request, Farm $farm): RedirectResponse
    {
        $user = $request->user();
        if (!$user) {
            abort(401);
        }

        $this->ensureUserHasFarmAccess($user->id, $farm);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'country' => ['nullable', 'string', 'max:100'],
            'timezone' => ['required', 'string', 'max:100'],
            'currency' => ['required', 'string', 'size:3'],
            'unit_system' => ['required', 'in:metric,imperial'],
            'is_active' => ['required', 'boolean'],
        ]);

        $farm->update([
            ...$data,
            'currency' => strtoupper($data['currency']),
        ]);

        return redirect()->route('farms.index')->with('success', 'Farm updated successfully.');
    }

    private function ensureUserHasFarmAccess(int $userId, Farm $farm): void
    {
        $hasAccess = $farm->users()
            ->where('users.id', $userId)
            ->exists();

        if (!$hasAccess) {
            abort(403, 'You do not have access to this farm.');
        }
    }
}

