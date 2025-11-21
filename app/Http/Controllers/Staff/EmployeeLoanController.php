<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\EmployeeLoan;
use App\Models\Staff;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeLoanController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/EmployeeLoans/Index', [
                'noFarm' => true,
                'loans' => ['data' => [], 'total' => 0],
            ]);
        }
        
        $filters = $request->only(['status', 'staff_id']);
        
        $query = EmployeeLoan::where('farm_id', $farmId)
            ->with(['staff', 'approver']);
        
        if ($filters['status'] ?? null) {
            $query->where('status', $filters['status']);
        }
        
        if ($filters['staff_id'] ?? null) {
            $query->where('staff_id', $filters['staff_id']);
        }
        
        $loans = $query->latest('application_date')->paginate(15)->withQueryString();
        
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/EmployeeLoans/Index', [
            'loans' => $loans,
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
        
        return Inertia::render('Staff/EmployeeLoans/Create', [
            'staff' => $staff,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_id' => 'required|exists:staff,id',
            'loan_amount' => 'required|numeric|min:0',
            'interest_rate' => 'nullable|numeric|min:0|max:100',
            'repayment_period_months' => 'required|integer|min:1',
            'loan_purpose' => 'required|string',
            'notes' => 'nullable|string',
        ]);

        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return back()->withErrors(['farm' => 'Please select a farm first.']);
        }

        // Calculate monthly payment
        $principal = $validated['loan_amount'];
        $rate = ($validated['interest_rate'] ?? 0) / 100 / 12;
        $periods = $validated['repayment_period_months'];
        
        if ($rate > 0) {
            $monthlyPayment = ($principal * $rate * pow(1 + $rate, $periods)) / (pow(1 + $rate, $periods) - 1);
        } else {
            $monthlyPayment = $principal / $periods;
        }

        $validated['farm_id'] = $farmId;
        $validated['loan_number'] = 'LOAN-' . strtoupper(Str::random(8));
        $validated['application_date'] = now();
        $validated['monthly_payment'] = round($monthlyPayment, 2);
        $validated['remaining_balance'] = $principal;
        $validated['status'] = 'pending';
        
        $loan = EmployeeLoan::create($validated);

        event(new DataUpdated($farmId, 'employee_loan', ['id' => $loan->id]));

        return redirect()->route('employee-loans.show', $loan->id)
            ->with('success', 'Loan application created successfully.');
    }

    public function show(EmployeeLoan $employeeLoan): Response
    {
        $employeeLoan->load(['staff', 'approver', 'farm']);
        
        return Inertia::render('Staff/EmployeeLoans/Show', [
            'loan' => $employeeLoan,
        ]);
    }

    public function edit(EmployeeLoan $employeeLoan): Response
    {
        $farmId = auth()->user()->current_farm_id;
        $staff = Staff::where('farm_id', $farmId)->get(['id', 'first_name', 'last_name', 'employee_id']);
        
        return Inertia::render('Staff/EmployeeLoans/Edit', [
            'loan' => $employeeLoan,
            'staff' => $staff,
        ]);
    }

    public function update(Request $request, EmployeeLoan $employeeLoan)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,approved,active,paid,defaulted,cancelled',
            'approval_date' => 'nullable|date',
            'disbursement_date' => 'nullable|date',
            'total_paid' => 'nullable|numeric|min:0',
            'remaining_balance' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        if ($validated['status'] === 'approved' && !$employeeLoan->approval_date) {
            $validated['approval_date'] = now();
            $validated['approved_by'] = $request->user()->id;
        }

        if ($validated['status'] === 'active' && !$employeeLoan->disbursement_date) {
            $validated['disbursement_date'] = now();
            $validated['first_payment_date'] = now()->addMonth();
        }

        $employeeLoan->update($validated);

        event(new DataUpdated($employeeLoan->farm_id, 'employee_loan', ['id' => $employeeLoan->id]));

        return redirect()->route('employee-loans.show', $employeeLoan->id)
            ->with('success', 'Loan updated successfully.');
    }

    public function destroy(EmployeeLoan $employeeLoan)
    {
        $employeeLoan->delete();

        return redirect()->route('employee-loans.index')
            ->with('success', 'Loan record deleted successfully.');
    }
}
