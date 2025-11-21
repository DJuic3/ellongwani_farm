<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\CompanyPolicy;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CompanyPolicyController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/CompanyPolicies/Index', [
                'noFarm' => true,
                'policies' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['status', 'category']);
        
        $query = CompanyPolicy::where('farm_id', $farmId)
            ->with(['creator', 'approver']);
        
        if ($filters['status'] ?? null) {
            $query->where('status', $filters['status']);
        }
        
        if ($filters['category'] ?? null) {
            $query->where('category', $filters['category']);
        }
        
        $policies = $query->latest()->paginate(15)->withQueryString();
        
        return Inertia::render('Staff/CompanyPolicies/Index', [
            'policies' => $policies,
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Staff/CompanyPolicies/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'content' => 'required|string',
            'category' => 'required|in:hr,safety,code_of_conduct,it,financial,other',
            'status' => 'required|in:draft,active,archived',
            'effective_date' => 'nullable|date',
            'expiry_date' => 'nullable|date|after_or_equal:effective_date',
            'version' => 'nullable|integer|min:1',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        $validated['created_by'] = $request->user()->id;
        $validated['version'] = $validated['version'] ?? 1;
        
        $policy = CompanyPolicy::create($validated);

        event(new DataUpdated($farmId, 'company_policy', ['id' => $policy->id]));

        return redirect()->route('company-policies.show', $policy->id)
            ->with('success', 'Company policy created successfully.');
    }

    public function show(CompanyPolicy $companyPolicy): Response
    {
        $companyPolicy->load(['creator', 'approver', 'farm']);
        
        return Inertia::render('Staff/CompanyPolicies/Show', [
            'policy' => $companyPolicy,
        ]);
    }

    public function edit(CompanyPolicy $companyPolicy): Response
    {
        return Inertia::render('Staff/CompanyPolicies/Edit', [
            'policy' => $companyPolicy,
        ]);
    }

    public function update(Request $request, CompanyPolicy $companyPolicy)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'content' => 'required|string',
            'category' => 'required|in:hr,safety,code_of_conduct,it,financial,other',
            'status' => 'required|in:draft,active,archived',
            'effective_date' => 'nullable|date',
            'expiry_date' => 'nullable|date|after_or_equal:effective_date',
            'approved_by' => 'nullable|exists:users,id',
        ]);

        if ($validated['status'] === 'active' && !$companyPolicy->approved_at) {
            $validated['approved_at'] = now();
            $validated['approved_by'] = $validated['approved_by'] ?? $request->user()->id;
        }

        $companyPolicy->update($validated);

        event(new DataUpdated($companyPolicy->farm_id, 'company_policy', ['id' => $companyPolicy->id]));

        return redirect()->route('company-policies.show', $companyPolicy->id)
            ->with('success', 'Company policy updated successfully.');
    }

    public function destroy(CompanyPolicy $companyPolicy)
    {
        $companyPolicy->delete();

        return redirect()->route('company-policies.index')
            ->with('success', 'Company policy deleted successfully.');
    }
}
