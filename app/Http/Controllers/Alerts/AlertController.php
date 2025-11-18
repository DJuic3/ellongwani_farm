<?php

namespace App\Http\Controllers\Alerts;

use App\Http\Controllers\Controller;
use App\Models\Alert;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AlertController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Alerts/Index', [
                'noFarm' => true,
                'alerts' => [
                    'data' => [],
                    'current_page' => 1,
                    'first_page_url' => null,
                    'from' => null,
                    'last_page' => 1,
                    'last_page_url' => null,
                    'links' => [],
                    'next_page_url' => null,
                    'path' => request()->url(),
                    'per_page' => 15,
                    'prev_page_url' => null,
                    'to' => null,
                    'total' => 0,
                ],
            ]);
        }
        
        $alerts = Alert::where('farm_id', $farmId)
            ->with(['triggeredBy', 'acknowledgedBy'])
            ->latest()
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_alerts' => Alert::where('farm_id', $farmId)->count(),
            'active_alerts' => Alert::where('farm_id', $farmId)->where('status', 'active')->count(),
            'acknowledged_alerts' => Alert::where('farm_id', $farmId)->where('status', 'acknowledged')->count(),
            'resolved_alerts' => Alert::where('farm_id', $farmId)->where('status', 'resolved')->count(),
        ];

        return Inertia::render('Alerts/Index', [
            'alerts' => $alerts,
            'stats' => $stats,
        ]);
    }

    public function show(Alert $alert): Response
    {
        $alert->load(['triggeredBy', 'acknowledgedBy', 'alertable']);

        return Inertia::render('Alerts/Show', [
            'alert' => $alert,
        ]);
    }

    public function acknowledge(Request $request, Alert $alert)
    {
        $alert->update([
            'status' => 'acknowledged',
            'acknowledged_by' => $request->user()->id,
            'acknowledged_at' => now(),
        ]);

        event(new DataUpdated($alert->farm_id, 'alert', ['id' => $alert->id]));

        return redirect()->back()
            ->with('success', 'Alert acknowledged.');
    }

    public function resolve(Request $request, Alert $alert)
    {
        $validated = $request->validate([
            'resolution_notes' => 'nullable|string',
        ]);

        $alert->update([
            'status' => 'resolved',
            'resolved_at' => now(),
            'resolution_notes' => $validated['resolution_notes'] ?? null,
        ]);

        event(new DataUpdated($alert->farm_id, 'alert', ['id' => $alert->id]));

        return redirect()->back()
            ->with('success', 'Alert resolved.');
    }

    public function dismiss(Alert $alert)
    {
        $alert->update(['status' => 'dismissed']);

        event(new DataUpdated($alert->farm_id, 'alert', ['id' => $alert->id]));

        return redirect()->back()
            ->with('success', 'Alert dismissed.');
    }
}
