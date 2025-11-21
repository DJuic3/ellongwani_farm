<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\CompanyDocument;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class CompanyDocumentController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/CompanyDocuments/Index', [
                'noFarm' => true,
                'documents' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['status', 'document_type']);
        
        $query = CompanyDocument::where('farm_id', $farmId)
            ->with('uploader');
        
        if ($filters['status'] ?? null) {
            $query->where('status', $filters['status']);
        }
        
        if ($filters['document_type'] ?? null) {
            $query->where('document_type', $filters['document_type']);
        }
        
        $documents = $query->latest()->paginate(15)->withQueryString();
        
        return Inertia::render('Staff/CompanyDocuments/Index', [
            'documents' => $documents,
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Staff/CompanyDocuments/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'document_type' => 'required|in:contract,license,certificate,insurance,legal,other',
            'file' => 'required|file|max:10240', // 10MB max
            'issue_date' => 'nullable|date',
            'expiry_date' => 'nullable|date|after_or_equal:issue_date',
            'status' => 'required|in:active,expired,archived',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $file = $request->file('file');
        $path = $file->store('company-documents', 'public');
        
        $validated['farm_id'] = $farmId;
        $validated['file_path'] = $path;
        $validated['file_name'] = $file->getClientOriginalName();
        $validated['mime_type'] = $file->getMimeType();
        $validated['file_size'] = $file->getSize();
        $validated['uploaded_by'] = $request->user()->id;
        
        $document = CompanyDocument::create($validated);

        event(new DataUpdated($farmId, 'company_document', ['id' => $document->id]));

        return redirect()->route('company-documents.show', $document->id)
            ->with('success', 'Company document uploaded successfully.');
    }

    public function show(CompanyDocument $companyDocument): Response
    {
        $companyDocument->load(['uploader', 'farm']);
        
        return Inertia::render('Staff/CompanyDocuments/Show', [
            'document' => $companyDocument,
        ]);
    }

    public function edit(CompanyDocument $companyDocument): Response
    {
        return Inertia::render('Staff/CompanyDocuments/Edit', [
            'document' => $companyDocument,
        ]);
    }

    public function update(Request $request, CompanyDocument $companyDocument)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'document_type' => 'required|in:contract,license,certificate,insurance,legal,other',
            'file' => 'nullable|file|max:10240',
            'issue_date' => 'nullable|date',
            'expiry_date' => 'nullable|date|after_or_equal:issue_date',
            'status' => 'required|in:active,expired,archived',
        ]);

        if ($request->hasFile('file')) {
            // Delete old file
            if ($companyDocument->file_path) {
                Storage::disk('public')->delete($companyDocument->file_path);
            }
            
            $file = $request->file('file');
            $path = $file->store('company-documents', 'public');
            
            $validated['file_path'] = $path;
            $validated['file_name'] = $file->getClientOriginalName();
            $validated['mime_type'] = $file->getMimeType();
            $validated['file_size'] = $file->getSize();
        }

        $companyDocument->update($validated);

        event(new DataUpdated($companyDocument->farm_id, 'company_document', ['id' => $companyDocument->id]));

        return redirect()->route('company-documents.show', $companyDocument->id)
            ->with('success', 'Company document updated successfully.');
    }

    public function destroy(CompanyDocument $companyDocument)
    {
        if ($companyDocument->file_path) {
            Storage::disk('public')->delete($companyDocument->file_path);
        }
        
        $companyDocument->delete();

        return redirect()->route('company-documents.index')
            ->with('success', 'Company document deleted successfully.');
    }
}
