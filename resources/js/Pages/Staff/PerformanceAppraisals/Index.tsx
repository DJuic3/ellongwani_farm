import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Badge } from '@/Components/ui/badge';
import { Plus, Eye, Edit, Trash2, Filter } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface PerformanceAppraisal {
    id: number;
    staff_id: number;
    appraisal_period: string;
    period_start_date: string;
    period_end_date: string;
    overall_rating?: number;
    rating_description?: string;
    goals_set: number;
    goals_achieved: number;
    status: string;
    staff?: Staff;
}

interface Props {
    appraisals: PaginatedData<PerformanceAppraisal>;
    staff: Staff[];
    noFarm?: boolean;
    filters?: {
        status?: string;
        staff_id?: string;
    };
}

export default function Index({ appraisals, staff = [], noFarm = false, filters = {} }: Props) {
    const [localFilters, setLocalFilters] = useState({
        status: filters.status || '',
        staff_id: filters.staff_id || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this performance appraisal?')) {
            router.delete(`/performance-appraisals/${id}`);
        }
    };

    const applyFilters = () => {
        router.get('/performance-appraisals', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            'draft': 'bg-gray-100 text-gray-800',
            'in_progress': 'bg-yellow-100 text-yellow-800',
            'completed': 'bg-green-100 text-green-800',
            'approved': 'bg-blue-100 text-blue-800',
            'cancelled': 'bg-red-100 text-red-800',
        };
        return (
            <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
                {status.replace('_', ' ').toUpperCase()}
            </Badge>
        );
    };

    const getRatingBadge = (rating?: number) => {
        if (!rating) return <span className="text-muted-foreground">-</span>;
        const variants: Record<number, string> = {
            5: 'bg-green-100 text-green-800',
            4: 'bg-blue-100 text-blue-800',
            3: 'bg-yellow-100 text-yellow-800',
            2: 'bg-orange-100 text-orange-800',
            1: 'bg-red-100 text-red-800',
        };
        return (
            <Badge className={variants[rating] || 'bg-gray-100 text-gray-800'}>
                {rating}/5
            </Badge>
        );
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout fullWidth>
                <Head title="Performance Appraisals" />
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">Please select a farm to view performance appraisals.</p>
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
                            Performance Appraisals
                        </h2>
                    </div>
                    <Link href="/performance-appraisals/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            New Appraisal
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Performance Appraisals" />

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
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="in_progress">In Progress</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="approved">Approved</SelectItem>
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
                                    setLocalFilters({ status: '', staff_id: '' });
                                    router.get('/performance-appraisals', {}, { preserveScroll: true, preserveState: true });
                                }} variant="outline">
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Appraisals Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Performance Appraisals</CardTitle>
                        <CardDescription>Employee performance reviews and ratings</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Appraisal Period</TableHead>
                                    <TableHead>Period</TableHead>
                                    <TableHead>Rating</TableHead>
                                    <TableHead>Goals</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {appraisals.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No performance appraisals found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    appraisals.data.map((appraisal) => (
                                        <TableRow key={appraisal.id}>
                                            <TableCell className="font-medium">
                                                {appraisal.staff
                                                    ? `${appraisal.staff.first_name} ${appraisal.staff.last_name}`
                                                    : 'N/A'}
                                            </TableCell>
                                            <TableCell>{appraisal.appraisal_period}</TableCell>
                                            <TableCell>
                                                {new Date(appraisal.period_start_date).toLocaleDateString()} - {' '}
                                                {new Date(appraisal.period_end_date).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>{getRatingBadge(appraisal.overall_rating)}</TableCell>
                                            <TableCell>
                                                {appraisal.goals_achieved}/{appraisal.goals_set}
                                            </TableCell>
                                            <TableCell>{getStatusBadge(appraisal.status)}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Link href={`/performance-appraisals/${appraisal.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/performance-appraisals/${appraisal.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(appraisal.id)}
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
                        {appraisals.links && appraisals.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {appraisals.from} to {appraisals.to} of {appraisals.total} results
                                </div>
                                <div className="flex gap-2">
                                    {appraisals.links.map((link, idx) => (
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

