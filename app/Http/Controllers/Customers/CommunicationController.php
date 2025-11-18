<?php

namespace App\Http\Controllers\Customers;

use App\Http\Controllers\Controller;
use App\Models\CustomerCommunication;
use App\Models\Customer;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CommunicationController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Customers/Communications/Index', [
                'noFarm' => true,
                'communications' => [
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
        
        $communications = CustomerCommunication::where('farm_id', $farmId)
            ->with('customer')
            ->latest()
            ->paginate(15);

        return Inertia::render('Customers/Communications/Index', [
            'communications' => $communications,
        ]);
    }

    public function create(): Response
    {
        $farmId = request()->user()->current_farm_id;
        $customers = $farmId ? Customer::where('farm_id', $farmId)->where('is_active', true)->orderBy('name')->get() : [];

        return Inertia::render('Customers/Communications/Create', [
            'customers' => $customers,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'communication_type' => 'required|in:email,phone,meeting,visit,letter,other',
            'direction' => 'required|in:inbound,outbound',
            'subject' => 'nullable|string|max:255',
            'message' => 'required|string',
            'status' => 'required|in:draft,sent,received,read,replied,archived',
            'priority' => 'required|in:low,normal,high,urgent',
            'category' => 'required|in:inquiry,complaint,feedback,order,payment,support,other',
            'response' => 'nullable|string',
            'response_date' => 'nullable|date',
            'requires_followup' => 'boolean',
            'followup_date' => 'nullable|date',
            'satisfaction_rating' => 'nullable|in:very_satisfied,satisfied,neutral,dissatisfied,very_dissatisfied',
            'feedback_notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['contacted_by'] = $request->user()->id;
        $communication = CustomerCommunication::create($validated);

        event(new DataUpdated($farmId, 'communication', ['id' => $communication->id]));

        return redirect()->route('communications.show', $communication->id)
            ->with('success', 'Communication record created successfully.');
    }

    public function show(CustomerCommunication $communication): Response
    {
        $communication->load(['customer', 'contactedBy']);

        return Inertia::render('Customers/Communications/Show', [
            'communication' => $communication,
        ]);
    }

    public function edit(CustomerCommunication $communication): Response
    {
        $farmId = request()->user()->current_farm_id;
        $customers = $farmId ? Customer::where('farm_id', $farmId)->where('is_active', true)->orderBy('name')->get() : [];

        return Inertia::render('Customers/Communications/Edit', [
            'communication' => $communication,
            'customers' => $customers,
        ]);
    }

    public function update(Request $request, CustomerCommunication $communication)
    {
        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'communication_type' => 'required|in:email,phone,meeting,visit,letter,other',
            'direction' => 'required|in:inbound,outbound',
            'subject' => 'nullable|string|max:255',
            'message' => 'required|string',
            'status' => 'required|in:draft,sent,received,read,replied,archived',
            'priority' => 'required|in:low,normal,high,urgent',
            'category' => 'required|in:inquiry,complaint,feedback,order,payment,support,other',
            'response' => 'nullable|string',
            'response_date' => 'nullable|date',
            'requires_followup' => 'boolean',
            'followup_date' => 'nullable|date',
            'satisfaction_rating' => 'nullable|in:very_satisfied,satisfied,neutral,dissatisfied,very_dissatisfied',
            'feedback_notes' => 'nullable|string',
        ]);

        $communication->update($validated);

        event(new DataUpdated($communication->farm_id, 'communication', ['id' => $communication->id]));

        return redirect()->route('communications.show', $communication->id)
            ->with('success', 'Communication record updated successfully.');
    }

    public function destroy(CustomerCommunication $communication)
    {
        $communication->delete();

        return redirect()->route('communications.index')
            ->with('success', 'Communication record deleted successfully.');
    }
}
