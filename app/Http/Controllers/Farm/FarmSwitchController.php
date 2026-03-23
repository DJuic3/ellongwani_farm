<?php

namespace App\Http\Controllers\Farm;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class FarmSwitchController extends Controller
{
    /**
     * Update the authenticated user's active farm context.
     */
    public function __invoke(Request $request)
    {
        $data = $request->validate([
            'farm_id' => ['required', 'exists:farms,id'],
        ]);

        $user = $request->user();

        if (! $user) {
            abort(401);
        }

        $hasAccess = $user->farms()
            ->where('farms.id', $data['farm_id'])
            ->exists();

        if (! $hasAccess) {
            abort(403, 'You do not have access to this farm.');
        }

        $user->forceFill(['current_farm_id' => $data['farm_id']])->save();
        $user->load('currentFarm:id,name');

        if ($request->routeIs('farms.show')) {
            return redirect()
                ->route('farms.show', ['farm' => $data['farm_id']])
                ->with('success', 'Switched to '.$user->currentFarm?->name.' farm.');
        }

        return back()->with('success', 'Switched to '.$user->currentFarm?->name.' farm.');
    }
}

