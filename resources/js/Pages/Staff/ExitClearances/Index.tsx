import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Badge } from '@/Components/ui/badge';
import { Plus, Eye, Edit, Trash2, Filter, CheckCircle2 } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface ExitClearance {
    id: number;
    staff_id: number;
    exit_date: string;
    exit_type: string;
    status: string;
    asset_returned: boolean;
    documents_handed_over: boolean;
    system_access_revoked: boolean;
    final_payment_processed: boolean;
    exit_interview_completed: boolean;
    clearance_completion_date?: string;
    staff?: Staff;
}

interface Props {
    exitClearances: PaginatedData<ExitClearance>;
    staff: Staff[];
    noFarm?: boolean;
    filters?: {
        status?: string;
        staff_id?: string;
        exit_type?: string;
    };
}

export default function Index({ exitClearances, staff = [], noFarm = false, filters = {} }: Props) {
    const [localFilters, setLocalFilters] = useState({
        status: filters.status || '',
        staff_id: filters.staff_id || '',
        exit_type: filters.exit_type || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this exit clearance?')) {
            router.delete(`/exit-clearances/${id}`);
        }
    };

    const applyFilters = () => {
        router.get('/exit-clearances', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            'initiated': 'bg-yellow-100 text-yellow-800',
            'in_progress': 'bg-blue-100 text-blue-800',
            'completed': 'bg-green-100 text-green-800',
            'cancelled': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
                {status.replace('_', ' ').toUpperCase()}
            </Badge>
        );
    };

    const getExitTypeBadge = (type: string) => {
        const variants: Record<string, string> = {
            'resignation': 'bg-blue-100 text-blue-800',
            'termination': 'bg-red-100 text-red-800',
            'retirement': 'bg-purple-100 text-purple-800',
            'end_of_contract': 'bg-gray-100 text-gray-800',
            'other': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[type] || 'bg-gray-100 text-gray-800'}>
                {type.replace('_', ' ').toUpperCase()}
            </Badge>
        );
    };

    const getCompletionProgress = (clearance: ExitClearance) => {
        const items = [
            clearance.asset_returned,
            clearance.documents_handed_over,
            clearance.system_access_revoked,
            clearance.final_payment_processed,
            clearance.exit_interview_completed,
        ];
        const completed = items.filter(Boolean).length;
        return `${completed}/5`;
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout fullWidth>
                <Head title="Exit Clearances" />
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">Please select a farm to view exit clearances.</p>
                    </CardContent>
                </Card>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">HR Management</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Exit Clearances
                        </h2>
                    </div>
                    <Link href="/exit-clearances/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Initiate Exit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Exit Clearances" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-5 w-5" />
                            Filters
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <label className="text-sm font-medium mb-2 block">Status</label>
                                <Select
                                    value={localFilters.status}
                                    onValueChange={(value) => setLocalFilters({ ...localFilters, status: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Statuses</SelectItem>
                                        <SelectItem value="initiated">Initiated</SelectItem>
                                        <SelectItem value="in_progress">In Progress</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="text-sm font-medium mb-2 block">Exit Type</label>
                                <Select
                                    value={localFilters.exit_type}
                                    onValueChange={(value) => setLocalFilters({ ...localFilters, exit_type: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Types" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="resignation">Resignation</SelectItem>
                                        <SelectItem value="termination">Termination</SelectItem>
                                        <SelectItem value="retirement">Retirement</SelectItem>
                                        <SelectItem value="end_of_contract">End of Contract</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="text-sm font-medium mb-2 block">Employee</label>
                                <Select
                                    value={localFilters.staff_id}
                                    onValueChange={(value) => setLocalFilters({ ...localFilters, staff_id: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Employees" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Employees</SelectItem>
                                        {staff.map((s) => (
                                            <SelectItem key={s.id} value={s.id.toString()}>
                                                {s.first_name} {s.last_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-end gap-2">
                                <Button onClick={applyFilters} className="flex-1">
                                    Apply
                                </Button>
                                <Button onClick={() => {
                                    setLocalFilters({ status: '', staff_id: '', exit_type: '' });
                                    router.get('/exit-clearances', {}, { preserveScroll: true, preserveState: true });
                                }} variant="outline">
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Exit Clearances Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Exit Clearances</CardTitle>
                        <CardDescription>Track employee exit processes and clearance completion</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Exit Date</TableHead>
                                    <TableHead>Exit Type</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Progress</TableHead>
                                    <TableHead>Completion Date</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {exitClearances.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No exit clearances found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    exitClearances.data.map((clearance) => (
                                        <TableRow key={clearance.id}>
                                            <TableCell className="font-medium">
                                                {clearance.staff
                                                    ? `${clearance.staff.first_name} ${clearance.staff.last_name}`
                                                    : 'N/A'}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(clearance.exit_date).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>{getExitTypeBadge(clearance.exit_type)}</TableCell>
                                            <TableCell>{getStatusBadge(clearance.status)}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">{getCompletionProgress(clearance)}</span>
                                                    {clearance.status === 'completed' && (
                                                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {clearance.clearance_completion_date
                                                    ? new Date(clearance.clearance_completion_date).toLocaleDateString()
                                                    : '-'}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Link href={`/exit-clearances/${clearance.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/exit-clearances/${clearance.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(clearance.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-red-600" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>

                        {/* Pagination */}
                        {exitClearances.links && exitClearances.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {exitClearances.from} to {exitClearances.to} of {exitClearances.total} results
                                </div>
                                <div className="flex gap-2">
                                    {exitClearances.links.map((link, idx) => (
                                        <Button
                                            key={idx}
                                            variant={link.active ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => link.url && router.get(link.url)}
                                            disabled={!link.url}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

