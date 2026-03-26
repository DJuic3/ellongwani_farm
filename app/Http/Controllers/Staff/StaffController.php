<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Staff;
use App\Models\Position;
use App\Models\Department;
use App\Models\Farm;
use App\Models\EmployeeAuditLog;
use App\Models\User;
use Spatie\Permission\Models\Role;
use App\Events\DataUpdated;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class StaffController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        
        if (!$farmId) {
            return Inertia::render('Staff/Index', [
                'noFarm' => true,
                'staff' => [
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
        
        $filters = $request->only(['search', 'status', 'employment_type', 'position_id', 'department_id']);
        
        $baseQuery = Staff::where('farm_id', $farmId);
        
        $filteredQuery = $this->applyFilters(clone $baseQuery, $filters);
        
        $staff = $filteredQuery
            ->with(['position', 'department', 'farm'])
            ->latest('hire_date')
            ->paginate(15)
            ->withQueryString();

        $stats = $this->buildStaffStats($baseQuery);
        $employmentBreakdown = $this->buildEmploymentBreakdown($baseQuery);
        $departmentBreakdown = $this->buildDepartmentBreakdown($baseQuery);

        return Inertia::render('Staff/Index', [
            'staff' => $staff,
            'stats' => $stats,
            'employmentBreakdown' => $employmentBreakdown,
            'departmentBreakdown' => $departmentBreakdown,
            'filters' => $filters,
            'statusOptions' => [
                ['value' => 'active', 'label' => 'Active'],
                ['value' => 'inactive', 'label' => 'Inactive'],
                ['value' => 'terminated', 'label' => 'Terminated'],
            ],
            'employmentTypeOptions' => [
                ['value' => 'full_time', 'label' => 'Full Time'],
                ['value' => 'part_time', 'label' => 'Part Time'],
                ['value' => 'contract', 'label' => 'Contract'],
                ['value' => 'seasonal', 'label' => 'Seasonal'],
            ],
            'positions' => Position::where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'departments' => Department::where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    private function buildStaffStats($query): array
    {
        $totalStaff = (clone $query)->count();
        $activeStaff = (clone $query)->where('status', 'active')->count();
        $inactiveStaff = (clone $query)->where('status', '!=', 'active')->count();
        $newHires = (clone $query)
            ->whereNotNull('hire_date')
            ->where('hire_date', '>=', now()->subDays(30))
            ->count();

        $avgTenure = (clone $query)
            ->whereNotNull('hire_date')
            ->selectRaw('AVG(TIMESTAMPDIFF(MONTH, hire_date, NOW())) as avg_months')
            ->value('avg_months');

        $avgWage = (clone $query)->avg('wage_amount');

        return [
            'total_staff' => $totalStaff,
            'active_staff' => $activeStaff,
            'inactive_staff' => $inactiveStaff,
            'new_hires_30_days' => $newHires,
            'avg_tenure_months' => $avgTenure ? round($avgTenure, 1) : 0,
            'avg_wage' => $avgWage ? round($avgWage, 2) : 0,
        ];
    }

    private function buildEmploymentBreakdown($query): array
    {
        $data = (clone $query)
            ->select('employment_type as label', DB::raw('COUNT(*) as count'))
            ->groupBy('employment_type')
            ->orderByDesc('count')
            ->get();

        return $data->map(function ($row) {
            return [
                'label' => ucfirst(str_replace('_', ' ', $row->label ?? 'Unknown')),
                'count' => (int) $row->count,
            ];
        })->toArray();
    }

    private function buildDepartmentBreakdown($query): array
    {
        $data = (clone $query)
            ->leftJoin('departments', 'staff.department_id', '=', 'departments.id')
            ->select(DB::raw('COALESCE(departments.name, "Unassigned") as label'), DB::raw('COUNT(*) as count'))
            ->groupBy('label')
            ->orderByDesc('count')
            ->limit(6)
            ->get();

        return $data->map(function ($row) {
            return [
                'label' => $row->label,
                'count' => (int) $row->count,
            ];
        })->toArray();
    }

    public function create(): Response
    {
        $positions = Position::where('is_active', true)->orderBy('name')->get();
        $departments = Department::where('is_active', true)->orderBy('name')->get();
        $farms = Farm::where('is_active', true)->orderBy('name')->get();
        $roles = Role::orderBy('name')->get();

        return Inertia::render('Staff/Create', [
            'positions' => $positions,
            'departments' => $departments,
            'farms' => $farms,
            'roles' => $roles,
        ]);
    }

    public function store(Request $request)
    {
        // Format ID number if provided (remove separators and reformat)
        if ($request->has('idnumber') && $request->idnumber) {
            $cleaned = preg_replace('/[^0-9A-Za-z]/', '', strtoupper($request->idnumber));
            if (strlen($cleaned) >= 12) {
                // Format: 00-0000000-X-00
                $formatted = substr($cleaned, 0, 2) . '-' . substr($cleaned, 2, 7) . '-' . substr($cleaned, 9, 1) . '-' . substr($cleaned, 10, 2);
                $request->merge(['idnumber' => $formatted]);
            }
        }

        $validated = $request->validate([
            'farm_id' => 'required|exists:farms,id',
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255|unique:users,email',
            'phone' => 'nullable|string|max:255',
            'address' => 'nullable|string',
            'date_of_birth' => 'nullable|date',
            'idnumber' => ['required', 'string', 'max:255', 'regex:/^\d{2}-\d{7}-[A-Z]-\d{2}$/'],
            'hire_date' => 'required|date',
            'employment_type' => 'required|in:full_time,part_time,contract,seasonal',
            'position_id' => 'required|exists:positions,id',
            'department_id' => 'nullable|exists:departments,id',
            'wage_type' => 'required|in:salary,hourly,piecework',
            'wage_amount' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'status' => 'required|in:active,inactive,terminated',
            'notes' => 'nullable|string',
            'role_id' => 'nullable|exists:roles,id',
            'create_user_account' => 'boolean',
            'user_farm_ids' => 'nullable|array',
            'user_farm_ids.*' => 'exists:farms,id',
        ]);

        $validated['employee_id'] = Staff::generateNextEmployeeId();
        $validated['department_id'] = $validated['department_id'] ?? null;
        $farmId = $validated['farm_id'];
        $createUserAccount = $validated['create_user_account'] ?? false;
        $roleId = $validated['role_id'] ?? null;
        $userFarmIds = collect($validated['user_farm_ids'] ?? [])
            ->map(fn ($id) => (int) $id)
            ->filter()
            ->unique()
            ->values()
            ->all();
        
        unset($validated['create_user_account'], $validated['role_id'], $validated['user_farm_ids']);

        // Create user account if email is provided and create_user_account is true
        $userId = null;
        if ($createUserAccount && !empty($validated['email'])) {
            $user = User::create([
                'name' => $validated['first_name'] . ' ' . $validated['last_name'],
                'email' => $validated['email'],
                'password' => Hash::make('password'), // Default password
                'current_farm_id' => in_array((int) $farmId, $userFarmIds, true) ? $farmId : ($userFarmIds[0] ?? $farmId),
                'password_changed_at' => null, // Will prompt for password change on first login
            ]);

            // Assign user to farm
            $farmAssignments = !empty($userFarmIds) ? $userFarmIds : [(int) $farmId];
            $user->farms()->sync(
                collect($farmAssignments)->mapWithKeys(fn ($id) => [$id => ['is_active' => true]])->all()
            );

            // Assign role if provided
            if ($roleId) {
                $role = Role::find($roleId);
                if ($role) {
                    $user->assignRole($role);
                }
            }

            $userId = $user->id;
        }

        $validated['user_id'] = $userId;
        $staff = Staff::create($validated);

        $this->logStaffAudit(
            staff: $staff,
            action: 'created',
            request: $request,
            description: 'Created staff profile'
        );

        // Send notification for new staff
        $notificationService = app(\App\Services\NotificationService::class);
        $staffName = $staff->first_name . ' ' . $staff->last_name;
        $notificationService->notifyNewStaff(
            $farmId,
            $staffName,
            $request->user()->id
        );

        event(new DataUpdated($farmId, 'staff', ['id' => $staff->id]));

        return redirect()->route('staff.show', $staff->id)
            ->with('success', 'Staff member created successfully.');
    }

    public function show(Staff $staff): Response
    {
        $staff->load([
            'position',
            'department',
            'farm',
            'user' => function ($query) {
                $query->with('roles');
            },
            'attendanceRecords' => function ($query) {
                $query->latest()->limit(10);
            },
            'leaveRecords' => function ($query) {
                $query->latest()->limit(10);
            }
        ]);

        return Inertia::render('Staff/Show', [
            'staff' => $staff,
        ]);
    }

    public function edit(Staff $staff): Response
    {
        $positions = Position::where('is_active', true)->orderBy('name')->get();
        $departments = Department::where('is_active', true)->orderBy('name')->get();
        $farms = Farm::where('is_active', true)->orderBy('name')->get();
        $roles = Role::orderBy('name')->get();
        
        // Load user and role if staff has a user account
        $staff->load('user');
        $userRole = null;
        $userFarmIds = [];
        if ($staff->user) {
            $userRole = $staff->user->roles()->first();
            $userFarmIds = $staff->user->farms()
                ->pluck('farms.id')
                ->map(fn ($id) => (int) $id)
                ->all();
        }

        $staffData = $staff->toArray();
        $staffData['hire_date'] = $staff->hire_date?->format('Y-m-d');
        $staffData['date_of_birth'] = $staff->date_of_birth?->format('Y-m-d');

        return Inertia::render('Staff/Edit', [
            'staff' => $staffData,
            'positions' => $positions,
            'departments' => $departments,
            'farms' => $farms,
            'roles' => $roles,
            'userRole' => $userRole,
            'userFarmIds' => $userFarmIds,
        ]);
    }

    public function update(Request $request, Staff $staff)
    {
        $originalData = $staff->getOriginal();

        // Format ID number if provided (remove separators and reformat)
        if ($request->has('idnumber') && $request->idnumber) {
            $cleaned = preg_replace('/[^0-9A-Za-z]/', '', strtoupper($request->idnumber));
            if (strlen($cleaned) >= 12) {
                // Format: 00-0000000-X-00
                $formatted = substr($cleaned, 0, 2) . '-' . substr($cleaned, 2, 7) . '-' . substr($cleaned, 9, 1) . '-' . substr($cleaned, 10, 2);
                $request->merge(['idnumber' => $formatted]);
            }
        }

        $validated = $request->validate([
            'farm_id' => 'required|exists:farms,id',
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255|unique:users,email,' . ($staff->user_id ?? 'NULL'),
            'phone' => 'nullable|string|max:255',
            'address' => 'nullable|string',
            'date_of_birth' => 'nullable|date',
            'idnumber' => ['required', 'string', 'max:255', 'regex:/^\d{2}-\d{7}-[A-Z]-\d{2}$/'],
            'hire_date' => 'required|date',
            'employment_type' => 'required|in:full_time,part_time,contract,seasonal',
            'position_id' => 'required|exists:positions,id',
            'department_id' => 'nullable|exists:departments,id',
            'wage_type' => 'required|in:salary,hourly,piecework',
            'wage_amount' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'status' => 'required|in:active,inactive,terminated',
            'notes' => 'nullable|string',
            'role_id' => 'nullable|exists:roles,id',
            'create_user_account' => 'boolean',
            'user_farm_ids' => 'nullable|array',
            'user_farm_ids.*' => 'exists:farms,id',
        ]);

        $validated['department_id'] = $validated['department_id'] ?? null;
        $farmId = $validated['farm_id'];
        $createUserAccount = $validated['create_user_account'] ?? false;
        $roleId = $validated['role_id'] ?? null;
        $userFarmIds = collect($validated['user_farm_ids'] ?? [])
            ->map(fn ($id) => (int) $id)
            ->filter()
            ->unique()
            ->values()
            ->all();
        
        unset($validated['create_user_account'], $validated['role_id'], $validated['user_farm_ids']);

        // Handle user account creation/update
        $userId = $staff->user_id;
        
        if ($createUserAccount && !empty($validated['email'])) {
            if ($userId) {
                // Update existing user account
                $user = User::find($userId);
                if ($user) {
                    $user->update([
                        'name' => $validated['first_name'] . ' ' . $validated['last_name'],
                        'email' => $validated['email'],
                        'current_farm_id' => in_array((int) $farmId, $userFarmIds, true) ? $farmId : ($userFarmIds[0] ?? $farmId),
                    ]);

                    // Update farm assignments for the user account
                    $farmAssignments = !empty($userFarmIds) ? $userFarmIds : [(int) $farmId];
                    $user->farms()->sync(
                        collect($farmAssignments)->mapWithKeys(fn ($id) => [$id => ['is_active' => true]])->all()
                    );

                    // Update role
                    if ($roleId) {
                        $role = Role::find($roleId);
                        if ($role) {
                            $user->syncRoles([$role]);
                        }
                    } else {
                        $user->syncRoles([]);
                    }
                }
            } else {
                // Create new user account
                $user = User::create([
                    'name' => $validated['first_name'] . ' ' . $validated['last_name'],
                    'email' => $validated['email'],
                    'password' => Hash::make('password'),
                    'current_farm_id' => in_array((int) $farmId, $userFarmIds, true) ? $farmId : ($userFarmIds[0] ?? $farmId),
                    'password_changed_at' => null,
                ]);

                $farmAssignments = !empty($userFarmIds) ? $userFarmIds : [(int) $farmId];
                $user->farms()->sync(
                    collect($farmAssignments)->mapWithKeys(fn ($id) => [$id => ['is_active' => true]])->all()
                );

                if ($roleId) {
                    $role = Role::find($roleId);
                    if ($role) {
                        $user->assignRole($role);
                    }
                }

                $userId = $user->id;
            }
        } else if ($userId && !$createUserAccount) {
            // If user account exists but checkbox is unchecked, we keep the user_id but don't create/update
            // Optionally, you could delete the user account here if needed
        }

        $validated['user_id'] = $userId;
        $staff->update($validated);

        $changes = $staff->getChanges();
        $this->logStaffUpdateAudits($staff, $originalData, $changes, $request);

        event(new DataUpdated($farmId, 'staff', ['id' => $staff->id]));

        return redirect()->route('staff.show', $staff->id)
            ->with('success', 'Staff member updated successfully.');
    }

    public function destroy(Request $request, Staff $staff)
    {
        $description = 'Deleted staff profile';
        $staffName = trim($staff->first_name . ' ' . $staff->last_name);
        if ($staffName !== '') {
            $description .= " ({$staffName})";
        }

        $this->logStaffAudit(
            staff: $staff,
            action: 'deleted',
            request: $request,
            description: $description
        );

        $staff->delete();

        return redirect()->route('staff.index')
            ->with('success', 'Staff member deleted successfully.');
    }

    public function sendEmail(Request $request, Staff $staff)
    {
        $farmId = $request->user()->current_farm_id;

        if (!$farmId || (int) $staff->farm_id !== (int) $farmId) {
            abort(403, 'You are not allowed to email this staff member.');
        }

        if (empty($staff->email)) {
            return back()->withErrors([
                'email' => 'This staff member does not have an email address.',
            ]);
        }

        $validated = $request->validate([
            'subject' => 'required|string|max:255',
            'message' => 'required|string|max:5000',
        ]);

        try {
            $recipientName = trim($staff->first_name . ' ' . $staff->last_name);
            $messageBody = $validated['message'];

            Mail::raw($messageBody, function ($mail) use ($staff, $validated, $recipientName) {
                $mail->to($staff->email, $recipientName !== '' ? $recipientName : null)
                    ->subject($validated['subject']);
            });

            $this->logStaffAudit(
                staff: $staff,
                action: 'emailed',
                request: $request,
                description: 'Sent email to staff member: ' . $validated['subject']
            );

            return back()->with('success', 'Email sent successfully.');
        } catch (\Throwable $e) {
            report($e);

            return back()->withErrors([
                'email' => 'Failed to send email. Please check mail settings and try again.',
            ]);
        }
    }

    public function sendBulkEmail(Request $request)
    {
        $farmId = $request->user()->current_farm_id;
        if (!$farmId) {
            return back()->withErrors([
                'bulk_email' => 'Please select a farm first.',
            ]);
        }

        $validated = $request->validate([
            'staff_ids' => 'required|array|min:1',
            'staff_ids.*' => 'integer|exists:staff,id',
            'subject' => 'required|string|max:255',
            'message' => 'required|string|max:5000',
        ]);

        $staffMembers = Staff::where('farm_id', $farmId)
            ->whereIn('id', $validated['staff_ids'])
            ->get();

        if ($staffMembers->isEmpty()) {
            return back()->withErrors([
                'bulk_email' => 'No valid staff selected for this farm.',
            ]);
        }

        $sent = 0;
        foreach ($staffMembers as $staff) {
            if (empty($staff->email)) {
                continue;
            }

            try {
                $recipientName = trim($staff->first_name . ' ' . $staff->last_name);
                Mail::raw($validated['message'], function ($mail) use ($staff, $validated, $recipientName) {
                    $mail->to($staff->email, $recipientName !== '' ? $recipientName : null)
                        ->subject($validated['subject']);
                });

                $this->logStaffAudit(
                    staff: $staff,
                    action: 'emailed',
                    request: $request,
                    description: 'Sent bulk email to staff member: ' . $validated['subject']
                );
                $sent++;
            } catch (\Throwable $e) {
                report($e);
            }
        }

        if ($sent === 0) {
            return back()->withErrors([
                'bulk_email' => 'No emails were sent. Ensure selected staff have valid email addresses and mail is configured.',
            ]);
        }

        return back()->with('success', "Bulk email sent to {$sent} staff member(s).");
    }

    private function applyFilters($query, array $filters)
    {
        if (!empty($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('first_name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('last_name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('email', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('employee_id', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('phone', 'like', '%' . $filters['search'] . '%');
            });
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['employment_type'])) {
            $query->where('employment_type', $filters['employment_type']);
        }

        if (!empty($filters['position_id'])) {
            $query->where('position_id', $filters['position_id']);
        }

        if (!empty($filters['department_id'])) {
            $query->where('department_id', $filters['department_id']);
        }

        return $query;
    }

    private function logStaffUpdateAudits(Staff $staff, array $originalData, array $changes, Request $request): void
    {
        $ignoredFields = ['updated_at'];
        foreach ($changes as $field => $newValue) {
            if (in_array($field, $ignoredFields, true)) {
                continue;
            }

            $oldValue = $originalData[$field] ?? null;

            $this->logStaffAudit(
                staff: $staff,
                action: 'updated',
                request: $request,
                fieldName: $field,
                oldValue: $this->stringifyAuditValue($oldValue),
                newValue: $this->stringifyAuditValue($newValue),
                description: "Updated {$field}"
            );
        }
    }

    private function logStaffAudit(
        Staff $staff,
        string $action,
        Request $request,
        ?string $fieldName = null,
        ?string $oldValue = null,
        ?string $newValue = null,
        ?string $description = null
    ): void {
        EmployeeAuditLog::create([
            'farm_id' => $staff->farm_id,
            'staff_id' => $staff->id,
            'model_type' => 'staff',
            'model_id' => $staff->id,
            'action' => $action,
            'field_name' => $fieldName,
            'old_value' => $oldValue,
            'new_value' => $newValue,
            'description' => $description,
            'changed_by' => $request->user()?->id,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);
    }

    private function stringifyAuditValue($value): ?string
    {
        if ($value === null) {
            return null;
        }

        if (is_bool($value)) {
            return $value ? 'true' : 'false';
        }

        if (is_scalar($value)) {
            return (string) $value;
        }

        return json_encode($value);
    }
}
