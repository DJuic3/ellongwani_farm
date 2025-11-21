<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\EmployeeDocument;
use App\Models\Staff;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeDocumentController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/EmployeeDocuments/Index', [
                'noFarm' => true,
                'documents' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['status', 'staff_id', 'document_type']);
        
        $query = EmployeeDocument::where('farm_id', $farmId)
            ->with(['staff', 'uploader']);
        
        if ($filters['status'] ?? null) {
            $query->where('status', $filters['status']);
        }
        
        if ($filters['staff_id'] ?? null) {
            $query->where('staff_id', $filters['staff_id']);
        }
        
        if ($filters['document_type'] ?? null) {
            $query->where('document_type', $filters['document_type']);
        }
        
        $documents = $query->latest()->paginate(15)->withQueryString();
        
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/EmployeeDocuments/Index', [
            'documents' => $documents,
            'staff' => $staff,
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)
            ->where('status', 'active')
            ->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/EmployeeDocuments/Create', [
            'staff' => $staff,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'document_type' => 'required|in:id,certificate,contract,performance_review,other',
            'file' => 'required|file|max:10240', // 10MB max
            'issue_date' => 'nullable|date',
            'expiry_date' => 'nullable|date|after_or_equal:issue_date',
            'status' => 'required|in:active,expired,archived',
            'version' => 'nullable|integer|min:1',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        $file = $request->file('file');
        $path = $file->store('employee-documents', 'public');
        
        $validated['farm_id'] = $farmId;
        $validated['file_path'] = $path;
        $validated['file_name'] = $file->getClientOriginalName();
        $validated['mime_type'] = $file->getMimeType();
        $validated['file_size'] = $file->getSize();
        $validated['uploaded_by'] = $request->user()->id;
        $validated['version'] = $validated['version'] ?? 1;
        
        $document = EmployeeDocument::create($validated);

        event(new DataUpdated($farmId, 'employee_document', ['id' => $document->id]));

        return redirect()->route('employee-documents.show', $document->id)
            ->with('success', 'Employee document uploaded successfully.');
    }

    public function show(EmployeeDocument $employeeDocument): Response
    {
        $employeeDocument->load(['staff', 'uploader', 'farm']);
        
        return Inertia::render('Staff/EmployeeDocuments/Show', [
            'document' => $employeeDocument,
        ]);
    }

    public function edit(EmployeeDocument $employeeDocument): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/EmployeeDocuments/Edit', [
            'document' => $employeeDocument,
            'staff' => $staff,
        ]);
    }

    public function update(Request $request, EmployeeDocument $employeeDocument)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'document_type' => 'required|in:id,certificate,contract,performance_review,other',
            'file' => 'nullable|file|max:10240',
            'issue_date' => 'nullable|date',
            'expiry_date' => 'nullable|date|after_or_equal:issue_date',
            'status' => 'required|in:active,expired,archived',
            'version' => 'nullable|integer|min:1',
        ]);

        if ($request->hasFile('file')) {
            // Delete old file
            if ($employeeDocument->file_path) {
                Storage::disk('public')->delete($employeeDocument->file_path);
            }
            
            $file = $request->file('file');
            $path = $file->store('employee-documents', 'public');
            
            $validated['file_path'] = $path;
            $validated['file_name'] = $file->getClientOriginalName();
            $validated['mime_type'] = $file->getMimeType();
            $validated['file_size'] = $file->getSize();
            $validated['version'] = ($employeeDocument->version ?? 1) + 1;
        }

        $employeeDocument->update($validated);

        event(new DataUpdated($employeeDocument->farm_id, 'employee_document', ['id' => $employeeDocument->id]));

        return redirect()->route('employee-documents.show', $employeeDocument->id)
            ->with('success', 'Employee document updated successfully.');
    }

    public function destroy(EmployeeDocument $employeeDocument)
    {
        if ($employeeDocument->file_path) {
            Storage::disk('public')->delete($employeeDocument->file_path);
        }
        
        $employeeDocument->delete();

        return redirect()->route('employee-documents.index')
            ->with('success', 'Employee document deleted successfully.');
    }
}
