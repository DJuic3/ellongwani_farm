import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Button } from '@/Components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface UserActivityLog {
    id: number;
    action?: string | null;
    method: string;
    path: string;
    route_name?: string | null;
    status_code: number;
    ip_address?: string | null;
    created_at: string;
    user?: {
        id: number;
        name: string;
        email: string;
    } | null;
}

interface Props {
    noFarm?: boolean;
    logs: PaginatedData<UserActivityLog>;
    filters?: {
        search?: string;
        method?: string;
        status_code?: string;
        from_date?: string;
        to_date?: string;
    };
    methodOptions?: Array<{ value: string; label: string }>;
    statusOptions?: Array<{ value: string; label: string }>;
}

export default function Index({ noFarm, logs, filters = {}, methodOptions = [], statusOptions = [] }: Props) {
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        method: filters.method || '',
        status_code: filters.status_code || '',
        from_date: filters.from_date || '',
        to_date: filters.to_date || '',
    });

    const applyFilters = () => {
        router.get('/user-activity-logs', localFilters, { preserveState: true, preserveScroll: true });
    };

    const resetFilters = () => {
        const cleared = { search: '', method: '', status_code: '', from_date: '', to_date: '' };
        setLocalFilters(cleared);
        router.get('/user-activity-logs', {}, { preserveState: true, preserveScroll: true });
    };

    const exportCsv = () => {
        const params = new URLSearchParams();

        if (localFilters.search) params.set('search', localFilters.search);
        if (localFilters.method) params.set('method', localFilters.method);
        if (localFilters.status_code) params.set('status_code', localFilters.status_code);
        if (localFilters.from_date) params.set('from_date', localFilters.from_date);
        if (localFilters.to_date) params.set('to_date', localFilters.to_date);

        const query = params.toString();
        window.open(`/user-activity-logs/export${query ? `?${query}` : ''}`, '_blank');
    };

    const methodBadgeClass = (method: string) => {
        if (method === 'GET') return 'bg-blue-100 text-blue-800';
        if (method === 'POST') return 'bg-green-100 text-green-800';
        if (method === 'PUT' || method === 'PATCH') return 'bg-amber-100 text-amber-800';
        if (method === 'DELETE') return 'bg-red-100 text-red-800';
        return 'bg-gray-100 text-gray-800';
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={<h2 className="text-xl font-semibold leading-tight text-gray-900">User Activity Logs</h2>}
        >
            <Head title="User Activity Logs" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center text-muted-foreground">
                            Please select a farm to view user activity logs.
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Filters</CardTitle>
                            <Button onClick={exportCsv} variant="outline">
                                Export CSV
                            </Button>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                            <div className="space-y-2 lg:col-span-2">
                                <Label htmlFor="search">Search</Label>
                                <Input
                                    id="search"
                                    placeholder="User, route, action, path..."
                                    value={localFilters.search}
                                    onChange={(e) => setLocalFilters((prev) => ({ ...prev, search: e.target.value }))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="method">Method</Label>
                                <Select
                                    value={localFilters.method || 'all'}
                                    onValueChange={(value) => setLocalFilters((prev) => ({ ...prev, method: value === 'all' ? '' : value }))}
                                >
                                    <SelectTrigger id="method">
                                        <SelectValue placeholder="All methods" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All methods</SelectItem>
                                        {methodOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="status_code">Status</Label>
                                <Select
                                    value={localFilters.status_code || 'all'}
                                    onValueChange={(value) => setLocalFilters((prev) => ({ ...prev, status_code: value === 'all' ? '' : value }))}
                                >
                                    <SelectTrigger id="status_code">
                                        <SelectValue placeholder="All status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All status</SelectItem>
                                        {statusOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="from_date">From Date</Label>
                                <Input
                                    id="from_date"
                                    type="date"
                                    value={localFilters.from_date}
                                    onChange={(e) => setLocalFilters((prev) => ({ ...prev, from_date: e.target.value }))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="to_date">To Date</Label>
                                <Input
                                    id="to_date"
                                    type="date"
                                    value={localFilters.to_date}
                                    onChange={(e) => setLocalFilters((prev) => ({ ...prev, to_date: e.target.value }))}
                                />
                            </div>
                            <div className="flex items-end gap-2">
                                <Button onClick={applyFilters} className="flex-1">
                                    Apply
                                </Button>
                                <Button onClick={resetFilters} variant="outline">
                                    Reset
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Activity Trail</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>User</TableHead>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Method</TableHead>
                                        <TableHead>Path</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>IP Address</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {logs.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                                                No activity logs found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        logs.data.map((log) => (
                                            <TableRow key={log.id}>
                                                <TableCell>{new Date(log.created_at).toLocaleString()}</TableCell>
                                                <TableCell>{log.user ? `${log.user.name} (${log.user.email})` : '-'}</TableCell>
                                                <TableCell className="max-w-[260px] truncate">{log.action || log.route_name || '-'}</TableCell>
                                                <TableCell>
                                                    <span className={`rounded px-2 py-1 text-xs ${methodBadgeClass(log.method)}`}>
                                                        {log.method}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="max-w-[280px] truncate">{log.path}</TableCell>
                                                <TableCell>{log.status_code}</TableCell>
                                                <TableCell>{log.ip_address || '-'}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>

                            {logs.links && logs.links.length > 3 && (
                                <div className="mt-4 flex items-center justify-between">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {logs.from} to {logs.to} of {logs.total} logs
                                    </div>
                                    <div className="flex gap-2">
                                        {logs.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`rounded px-3 py-2 text-sm ${
                                                    link.active ? 'bg-primary text-primary-foreground' : 'border bg-background hover:bg-accent'
                                                } ${!link.url && 'cursor-not-allowed opacity-50'}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}
        </AuthenticatedLayout>
    );
}

