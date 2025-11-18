<?php

namespace App\Http\Controllers\Market;

use App\Http\Controllers\Controller;
use App\Models\MarketTracker;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MarketTrackerController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('MarketTrackers/Index', [
                'noFarm' => true,
                'marketTrackers' => [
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
        
        $marketTrackers = MarketTracker::where('farm_id', $farmId)
            ->latest('tracking_date')
            ->paginate(15);

        // Calculate stats
        $stats = [
            'total_records' => MarketTracker::where('farm_id', $farmId)->count(),
            'recent_records' => MarketTracker::where('farm_id', $farmId)
                ->where('tracking_date', '>=', now()->subDays(30))
                ->count(),
        ];

        return Inertia::render('MarketTrackers/Index', [
            'marketTrackers' => $marketTrackers,
            'stats' => $stats,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('MarketTrackers/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_name' => 'required|string|max:255',
            'product_type' => 'required|in:crop,livestock,dairy,poultry,other',
            'tracking_date' => 'required|date',
            'market_price' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'sales_channel' => 'required|in:wholesale,retail,export,local_market,online,direct',
            'location' => 'nullable|string|max:255',
            'unit' => 'required|string|max:20',
            'demand_level' => 'nullable|numeric|min:0|max:100',
            'competitor_analysis' => 'nullable|string',
            'notes' => 'nullable|string',
            'source' => 'nullable|string|max:255',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $marketTracker = MarketTracker::create($validated);

        event(new DataUpdated($farmId, 'market_tracker', ['id' => $marketTracker->id]));

        return redirect()->route('market-trackers.show', $marketTracker->id)
            ->with('success', 'Market tracker created successfully.');
    }

    public function show(MarketTracker $marketTracker): Response
    {
        return Inertia::render('MarketTrackers/Show', [
            'marketTracker' => $marketTracker,
        ]);
    }

    public function edit(MarketTracker $marketTracker): Response
    {
        return Inertia::render('MarketTrackers/Edit', [
            'marketTracker' => $marketTracker,
        ]);
    }

    public function update(Request $request, MarketTracker $marketTracker)
    {
        $validated = $request->validate([
            'product_name' => 'required|string|max:255',
            'product_type' => 'required|in:crop,livestock,dairy,poultry,other',
            'tracking_date' => 'required|date',
            'market_price' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'sales_channel' => 'required|in:wholesale,retail,export,local_market,online,direct',
            'location' => 'nullable|string|max:255',
            'unit' => 'required|string|max:20',
            'demand_level' => 'nullable|numeric|min:0|max:100',
            'competitor_analysis' => 'nullable|string',
            'notes' => 'nullable|string',
            'source' => 'nullable|string|max:255',
        ]);

        $marketTracker->update($validated);

        event(new DataUpdated($marketTracker->farm_id, 'market_tracker', ['id' => $marketTracker->id]));

        return redirect()->route('market-trackers.show', $marketTracker->id)
            ->with('success', 'Market tracker updated successfully.');
    }

    public function destroy(MarketTracker $marketTracker)
    {
        $marketTracker->delete();

        return redirect()->route('market-trackers.index')
            ->with('success', 'Market tracker deleted successfully.');
    }
}
