<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\CompanyProfile;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CompanyProfileController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/CompanyProfiles/Index', [
                'noFarm' => true,
                'profiles' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $profiles = CompanyProfile::where('farm_id', $farmId)
            ->with('farm')
            ->latest()
            ->paginate(15)
            ->withQueryString();
        
        return Inertia::render('Staff/CompanyProfiles/Index', [
            'profiles' => $profiles,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Staff/CompanyProfiles/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'company_name' => 'required|string|max:255',
            'registration_number' => 'nullable|string|max:255',
            'tax_id' => 'nullable|string|max:255',
            'address' => 'nullable|string',
            'phone' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'website' => 'nullable|url|max:255',
            'description' => 'nullable|string',
            'established_date' => 'nullable|date',
            'industry' => 'nullable|string|max:255',
            'number_of_employees' => 'nullable|integer|min:0',
            'additional_info' => 'nullable|array',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $validated['farm_id'] = $farmId;
        
        $profile = CompanyProfile::create($validated);

        event(new DataUpdated($farmId, 'company_profile', ['id' => $profile->id]));

        return redirect()->route('company-profiles.show', $profile->id)
            ->with('success', 'Company profile created successfully.');
    }

    public function show(CompanyProfile $companyProfile): Response
    {
        $companyProfile->load('farm');
        
        return Inertia::render('Staff/CompanyProfiles/Show', [
            'profile' => $companyProfile,
        ]);
    }

    public function edit(CompanyProfile $companyProfile): Response
    {
        return Inertia::render('Staff/CompanyProfiles/Edit', [
            'profile' => $companyProfile,
        ]);
    }

    public function update(Request $request, CompanyProfile $companyProfile)
    {
        $validated = $request->validate([
            'company_name' => 'required|string|max:255',
            'registration_number' => 'nullable|string|max:255',
            'tax_id' => 'nullable|string|max:255',
            'address' => 'nullable|string',
            'phone' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'website' => 'nullable|url|max:255',
            'description' => 'nullable|string',
            'established_date' => 'nullable|date',
            'industry' => 'nullable|string|max:255',
            'number_of_employees' => 'nullable|integer|min:0',
            'additional_info' => 'nullable|array',
        ]);

        $companyProfile->update($validated);

        event(new DataUpdated($companyProfile->farm_id, 'company_profile', ['id' => $companyProfile->id]));

        return redirect()->route('company-profiles.show', $companyProfile->id)
            ->with('success', 'Company profile updated successfully.');
    }

    public function destroy(CompanyProfile $companyProfile)
    {
        $companyProfile->delete();

        return redirect()->route('company-profiles.index')
            ->with('success', 'Company profile deleted successfully.');
    }
}
