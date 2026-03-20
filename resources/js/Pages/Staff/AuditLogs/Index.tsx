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

interface AuditLog {
    id: number;
    action: 'created' | 'updated' | 'deleted';
    model_type: string;
    model_id: number;
    field_name?: string | null;
    old_value?: string | null;
    new_value?: string | null;
    description?: string | null;
    created_at: string;
    staff?: {
        id: number;
        first_name: string;
        last_name: string;
        employee_id: string;
    } | null;
    changer?: {
        id: number;
        name: string;
    } | null;
}

interface Props {
    noFarm?: boolean;
    logs: PaginatedData<AuditLog>;
    filters?: {
        search?: string;
        action?: string;
        model_type?: string;
        from_date?: string;
        to_date?: string;
    };
    actionOptions?: Array<{ value: string; label: string }>;
    modelTypeOptions?: Array<{ value: string; label: string }>;
}

export default function Index({ noFarm, logs, filters = {}, actionOptions = [], modelTypeOptions = [] }: Props) {
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        action: filters.action || '',
        model_type: filters.model_type || '',
        from_date: filters.from_date || '',
        to_date: filters.to_date || '',
    });

    const applyFilters = () => {
        router.get('/employee-audit-logs', localFilters, { preserveState: true, preserveScroll: true });
    };

    const resetFilters = () => {
        const cleared = { search: '', action: '', model_type: '', from_date: '', to_date: '' };
        setLocalFilters(cleared);
        router.get('/employee-audit-logs', {}, { preserveState: true, preserveScroll: true });
    };

    const badgeClass = (action: string) => {
        if (action === 'created') return 'bg-green-100 text-green-800';
        if (action === 'deleted') return 'bg-red-100 text-red-800';
        return 'bg-blue-100 text-blue-800';
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={<h2 className="text-xl font-semibold leading-tight text-gray-900">Employee Audit Logs</h2>}
        >
            <Head title="Employee Audit Logs" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center text-muted-foreground">
                            Please select a farm to view audit logs.
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Logs</CardTitle></CardHeader>
                            <CardContent className="text-2xl font-semibold">{logs.total || 0}</CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Created</CardTitle></CardHeader>
                            <CardContent className="text-2xl font-semibold">{logs.data.filter((log) => log.action === 'created').length}</CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Updated</CardTitle></CardHeader>
                            <CardContent className="text-2xl font-semibold">{logs.data.filter((log) => log.action === 'updated').length}</CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Deleted</CardTitle></CardHeader>
                            <CardContent className="text-2xl font-semibold">{logs.data.filter((log) => log.action === 'deleted').length}</CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader><CardTitle>Filters</CardTitle></CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                            <div className="space-y-2 lg:col-span-2">
                                <Label htmlFor="search">Search</Label>
                                <Input
                                    id="search"
                                    placeholder="Staff, user, field, value..."
                                    value={localFilters.search}
                                    onChange={(e) => setLocalFilters((prev) => ({ ...prev, search: e.target.value }))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="action">Action</Label>
                                <Select
                                    value={localFilters.action || 'all'}
                                    onValueChange={(value) => setLocalFilters((prev) => ({ ...prev, action: value === 'all' ? '' : value }))}
                                >
                                    <SelectTrigger id="action">
                                        <SelectValue placeholder="All actions" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All actions</SelectItem>
                                        {actionOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="model_type">Module</Label>
                                <Select
                                    value={localFilters.model_type || 'all'}
                                    onValueChange={(value) => setLocalFilters((prev) => ({ ...prev, model_type: value === 'all' ? '' : value }))}
                                >
                                    <SelectTrigger id="model_type">
                                        <SelectValue placeholder="All modules" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All modules</SelectItem>
                                        {modelTypeOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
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
                                <Button onClick={applyFilters} className="flex-1">Apply</Button>
                                <Button onClick={resetFilters} variant="outline">Reset</Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle>Audit Trail</CardTitle></CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Staff</TableHead>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Field</TableHead>
                                        <TableHead>Old</TableHead>
                                        <TableHead>New</TableHead>
                                        <TableHead>Changed By</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {logs.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No audit logs found.</TableCell>
                                        </TableRow>
                                    ) : (
                                        logs.data.map((log) => (
                                            <TableRow key={log.id}>
                                                <TableCell>{new Date(log.created_at).toLocaleString()}</TableCell>
                                                <TableCell>
                                                    {log.staff
                                                        ? `${log.staff.first_name} ${log.staff.last_name} (${log.staff.employee_id})`
                                                        : '-'}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${badgeClass(log.action)}`}>
                                                        {log.action}
                                                    </span>
                                                </TableCell>
                                                <TableCell>{log.field_name || '-'}</TableCell>
                                                <TableCell className="max-w-[200px] truncate">{log.old_value || '-'}</TableCell>
                                                <TableCell className="max-w-[200px] truncate">{log.new_value || '-'}</TableCell>
                                                <TableCell>{log.changer?.name || '-'}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>

                            {logs.links && logs.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {logs.from} to {logs.to} of {logs.total} logs
                                    </div>
                                    <div className="flex gap-2">
                                        {logs.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`px-3 py-2 rounded text-sm ${
                                                    link.active
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'bg-background border hover:bg-accent'
                                                } ${!link.url && 'opacity-50 cursor-not-allowed'}`}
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
