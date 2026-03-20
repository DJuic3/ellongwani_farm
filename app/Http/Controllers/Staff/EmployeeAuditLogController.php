<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\EmployeeAuditLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeAuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        $filters = $request->only(['search', 'action', 'model_type', 'from_date', 'to_date']);

        if (!$farmId) {
            return Inertia::render('Staff/AuditLogs/Index', [
                'noFarm' => true,
                'logs' => [
                    'data' => [],
                    'current_page' => 1,
                    'first_page_url' => null,
                    'from' => null,
                    'last_page' => 1,
                    'last_page_url' => null,
                    'links' => [],
                    'next_page_url' => null,
                    'path' => request()->url(),
                    'per_page' => 20,
                    'prev_page_url' => null,
                    'to' => null,
                    'total' => 0,
                ],
                'filters' => $filters,
                'actionOptions' => [],
                'modelTypeOptions' => [],
            ]);
        }

        $query = EmployeeAuditLog::where('farm_id', $farmId)
            ->with(['staff:id,first_name,last_name,employee_id', 'changer:id,name']);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($inner) use ($search) {
                $inner->where('description', 'like', "%{$search}%")
                    ->orWhere('field_name', 'like', "%{$search}%")
                    ->orWhere('old_value', 'like', "%{$search}%")
                    ->orWhere('new_value', 'like', "%{$search}%")
                    ->orWhereHas('staff', function ($staffQuery) use ($search) {
                        $staffQuery->where('first_name', 'like', "%{$search}%")
                            ->orWhere('last_name', 'like', "%{$search}%")
                            ->orWhere('employee_id', 'like', "%{$search}%");
                    })
                    ->orWhereHas('changer', function ($userQuery) use ($search) {
                        $userQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        if (!empty($filters['action'])) {
            $query->where('action', $filters['action']);
        }

        if (!empty($filters['model_type'])) {
            $query->where('model_type', $filters['model_type']);
        }

        if (!empty($filters['from_date'])) {
            $query->whereDate('created_at', '>=', $filters['from_date']);
        }

        if (!empty($filters['to_date'])) {
            $query->whereDate('created_at', '<=', $filters['to_date']);
        }

        $logs = $query
            ->latest('created_at')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Staff/AuditLogs/Index', [
            'logs' => $logs,
            'filters' => $filters,
            'actionOptions' => [
                ['value' => 'created', 'label' => 'Created'],
                ['value' => 'updated', 'label' => 'Updated'],
                ['value' => 'deleted', 'label' => 'Deleted'],
            ],
            'modelTypeOptions' => EmployeeAuditLog::where('farm_id', $farmId)
                ->select('model_type')
                ->distinct()
                ->orderBy('model_type')
                ->get()
                ->map(fn ($row) => [
                    'value' => $row->model_type,
                    'label' => str($row->model_type)
                        ->replace('_', ' ')
                        ->title()
                        ->toString(),
                ])
                ->values(),
        ]);
    }
}
