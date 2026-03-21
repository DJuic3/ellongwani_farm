<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\UserActivityLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserActivityLogController extends Controller
{
    public function index(Request $request): Response
    {
        $farmId = $request->user()->current_farm_id;
        $filters = $request->only(['search', 'method', 'status_code', 'from_date', 'to_date']);

        if (!$farmId) {
            return Inertia::render('Admin/UserActivityLogs/Index', [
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
                'methodOptions' => [],
                'statusOptions' => [],
            ]);
        }

        $query = UserActivityLog::query()
            ->where('farm_id', $farmId)
            ->with(['user:id,name,email']);

        if (!empty($filters['search'])) {
            $search = trim((string) $filters['search']);
            $query->where(function ($inner) use ($search) {
                $inner->where('action', 'like', "%{$search}%")
                    ->orWhere('path', 'like', "%{$search}%")
                    ->orWhere('route_name', 'like', "%{$search}%")
                    ->orWhere('ip_address', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($userQuery) use ($search) {
                        $userQuery->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        if (!empty($filters['method'])) {
            $query->where('method', strtoupper((string) $filters['method']));
        }

        if (!empty($filters['status_code'])) {
            $query->where('status_code', (int) $filters['status_code']);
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

        return Inertia::render('Admin/UserActivityLogs/Index', [
            'logs' => $logs,
            'filters' => $filters,
            'methodOptions' => UserActivityLog::where('farm_id', $farmId)
                ->select('method')
                ->distinct()
                ->orderBy('method')
                ->get()
                ->map(fn ($row) => [
                    'value' => $row->method,
                    'label' => $row->method,
                ])
                ->values(),
            'statusOptions' => UserActivityLog::where('farm_id', $farmId)
                ->select('status_code')
                ->distinct()
                ->orderBy('status_code')
                ->get()
                ->map(fn ($row) => [
                    'value' => (string) $row->status_code,
                    'label' => (string) $row->status_code,
                ])
                ->values(),
        ]);
    }

    public function export(Request $request)
    {
        $farmId = $request->user()->current_farm_id;
        if (!$farmId) {
            return redirect()->route('user-activity-logs.index')->with('error', 'Please select a farm first.');
        }

        $filters = $request->only(['search', 'method', 'status_code', 'from_date', 'to_date']);

        $query = UserActivityLog::query()
            ->where('farm_id', $farmId)
            ->with(['user:id,name,email']);

        if (!empty($filters['search'])) {
            $search = trim((string) $filters['search']);
            $query->where(function ($inner) use ($search) {
                $inner->where('action', 'like', "%{$search}%")
                    ->orWhere('path', 'like', "%{$search}%")
                    ->orWhere('route_name', 'like', "%{$search}%")
                    ->orWhere('ip_address', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($userQuery) use ($search) {
                        $userQuery->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        if (!empty($filters['method'])) {
            $query->where('method', strtoupper((string) $filters['method']));
        }

        if (!empty($filters['status_code'])) {
            $query->where('status_code', (int) $filters['status_code']);
        }

        if (!empty($filters['from_date'])) {
            $query->whereDate('created_at', '>=', $filters['from_date']);
        }

        if (!empty($filters['to_date'])) {
            $query->whereDate('created_at', '<=', $filters['to_date']);
        }

        $filename = 'user_activity_logs_' . now()->format('Y_m_d_His') . '.csv';

        return response()->streamDownload(function () use ($query) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, [
                'Date Time',
                'User',
                'Email',
                'Action',
                'Method',
                'Path',
                'Route',
                'Status Code',
                'IP Address',
            ]);

            $query->latest('created_at')->chunk(1000, function ($chunk) use ($handle) {
                foreach ($chunk as $log) {
                    fputcsv($handle, [
                        optional($log->created_at)->toDateTimeString(),
                        $log->user?->name,
                        $log->user?->email,
                        $log->action,
                        $log->method,
                        $log->path,
                        $log->route_name,
                        $log->status_code,
                        $log->ip_address,
                    ]);
                }
            });

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv',
        ]);
    }
}

