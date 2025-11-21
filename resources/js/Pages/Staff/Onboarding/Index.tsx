import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Input } from '@/Components/ui/input';
import { Badge } from '@/Components/ui/badge';
import { Plus, Eye, Edit, Trash2, Filter, Search } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface User {
    id: number;
    name: string;
}

interface OnboardingRecord {
    id: number;
    staff_id: number;
    step: string;
    status: string;
    orientation_completed: boolean;
    documents_completed: boolean;
    equipment_completed: boolean;
    training_completed: boolean;
    completion_completed: boolean;
    completion_date?: string;
    staff?: Staff;
    assignedTo?: User;
}

interface Props {
    onboarding: PaginatedData<OnboardingRecord>;
    noFarm?: boolean;
    filters?: {
        status?: string;
        step?: string;
    };
}

export default function Index({ onboarding, noFarm = false, filters = {} }: Props) {
    const [localFilters, setLocalFilters] = useState({
        status: filters.status || 'all',
        step: filters.step || 'all',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this onboarding record?')) {
            router.delete(`/onboarding/${id}`);
        }
    };

    const applyFilters = () => {
        const filtersToSend: Record<string, string> = {};
        if (localFilters.status && localFilters.status !== 'all') {
            filtersToSend.status = localFilters.status;
        }
        if (localFilters.step && localFilters.step !== 'all') {
            filtersToSend.step = localFilters.step;
        }
        router.get('/onboarding', filtersToSend, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        const cleared = { status: 'all', step: 'all' };
        setLocalFilters(cleared);
        router.get('/onboarding', {}, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            'in_progress': 'bg-yellow-100 text-yellow-800',
            'completed': 'bg-green-100 text-green-800',
            'on_hold': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
                {status.replace('_', ' ').toUpperCase()}
            </Badge>
        );
    };

    const getStepBadge = (step: string) => {
        const steps: Record<string, string> = {
            'orientation': 'bg-blue-100 text-blue-800',
            'documents': 'bg-purple-100 text-purple-800',
            'equipment': 'bg-orange-100 text-orange-800',
            'training': 'bg-indigo-100 text-indigo-800',
            'completion': 'bg-green-100 text-green-800',
        };
        return (
            <Badge className={steps[step] || 'bg-gray-100 text-gray-800'}>
                {step.toUpperCase()}
            </Badge>
        );
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout fullWidth>
                <Head title="Onboarding" />
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">Please select a farm to view onboarding records.</p>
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
                            Onboarding Management
                        </h2>
                    </div>
                    <Link href="/onboarding/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            New Onboarding
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Onboarding Management" />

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
                                    value={localFilters.status || 'all'}
                                    onValueChange={(value) => setLocalFilters({ ...localFilters, status: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Statuses</SelectItem>
                                        <SelectItem value="in_progress">In Progress</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="on_hold">On Hold</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="text-sm font-medium mb-2 block">Step</label>
                                <Select
                                    value={localFilters.step || 'all'}
                                    onValueChange={(value) => setLocalFilters({ ...localFilters, step: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Steps" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Steps</SelectItem>
                                        <SelectItem value="orientation">Orientation</SelectItem>
                                        <SelectItem value="documents">Documents</SelectItem>
                                        <SelectItem value="equipment">Equipment</SelectItem>
                                        <SelectItem value="training">Training</SelectItem>
                                        <SelectItem value="completion">Completion</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-end gap-2">
                                <Button onClick={applyFilters} className="flex-1">
                                    <Search className="h-4 w-4 mr-2" />
                                    Apply
                                </Button>
                                <Button onClick={resetFilters} variant="outline">
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Onboarding Records Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Onboarding Records</CardTitle>
                        <CardDescription>Track employee onboarding progress</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Current Step</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Progress</TableHead>
                                    <TableHead>Completion Date</TableHead>
                                    <TableHead>Assigned To</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {onboarding.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No onboarding records found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    onboarding.data.map((record) => {
                                        const completedSteps = [
                                            record.orientation_completed,
                                            record.documents_completed,
                                            record.equipment_completed,
                                            record.training_completed,
                                            record.completion_completed,
                                        ].filter(Boolean).length;
                                        const totalSteps = 5;
                                        const progress = (completedSteps / totalSteps) * 100;

                                        return (
                                            <TableRow key={record.id}>
                                                <TableCell>
                                                    {record.staff
                                                        ? `${record.staff.first_name} ${record.staff.last_name} (${record.staff.employee_id})`
                                                        : 'N/A'}
                                                </TableCell>
                                                <TableCell>{getStepBadge(record.step)}</TableCell>
                                                <TableCell>{getStatusBadge(record.status)}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                                                            <div
                                                                className="bg-blue-600 h-2 rounded-full"
                                                                style={{ width: `${progress}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-sm text-muted-foreground">
                                                            {completedSteps}/{totalSteps}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {record.completion_date
                                                        ? new Date(record.completion_date).toLocaleDateString()
                                                        : '-'}
                                                </TableCell>
                                                <TableCell>{record.assignedTo?.name || '-'}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Link href={`/onboarding/${record.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/onboarding/${record.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => handleDelete(record.id)}
                                                        >
                                                            <Trash2 className="h-4 w-4 text-red-600" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>

                        {/* Pagination */}
                        {onboarding.links && onboarding.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {onboarding.from} to {onboarding.to} of {onboarding.total} results
                                </div>
                                <div className="flex gap-2">
                                    {onboarding.links.map((link, idx) => (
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

