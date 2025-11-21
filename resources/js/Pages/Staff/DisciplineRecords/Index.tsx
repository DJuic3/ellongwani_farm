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

interface DisciplineRecord {
    id: number;
    staff_id: number;
    incident_date: string;
    incident_description: string;
    disciplinary_action: string;
    severity: string;
    outcome?: string;
    staff?: Staff;
}

interface Props {
    disciplineRecords: PaginatedData<DisciplineRecord>;
    staff: Staff[];
    noFarm?: boolean;
    filters?: {
        staff_id?: string;
        severity?: string;
    };
}

export default function Index({ disciplineRecords, staff = [], noFarm = false, filters = {} }: Props) {
    const [localFilters, setLocalFilters] = useState({
        staff_id: filters.staff_id || '',
        severity: filters.severity || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this discipline record?')) {
            router.delete(`/discipline-records/${id}`);
        }
    };

    const applyFilters = () => {
        router.get('/discipline-records', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const getSeverityBadge = (severity: string) => {
        const variants: Record<string, string> = {
            'verbal_warning': 'bg-yellow-100 text-yellow-800',
            'written_warning': 'bg-orange-100 text-orange-800',
            'suspension': 'bg-red-100 text-red-800',
            'termination': 'bg-red-200 text-red-900',
            'other': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[severity] || 'bg-gray-100 text-gray-800'}>
                {severity.replace('_', ' ').toUpperCase()}
            </Badge>
        );
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout fullWidth>
                <Head title="Discipline Records" />
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">Please select a farm to view discipline records.</p>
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
                            Discipline Records
                        </h2>
                    </div>
                    <Link href="/discipline-records/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            New Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Discipline Records" />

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
                            <div>
                                <label className="text-sm font-medium mb-2 block">Severity</label>
                                <Select
                                    value={localFilters.severity}
                                    onValueChange={(value) => setLocalFilters({ ...localFilters, severity: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Severities" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Severities</SelectItem>
                                        <SelectItem value="verbal_warning">Verbal Warning</SelectItem>
                                        <SelectItem value="written_warning">Written Warning</SelectItem>
                                        <SelectItem value="suspension">Suspension</SelectItem>
                                        <SelectItem value="termination">Termination</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-end gap-2">
                                <Button onClick={applyFilters} className="flex-1">
                                    Apply
                                </Button>
                                <Button onClick={() => {
                                    setLocalFilters({ staff_id: '', severity: '' });
                                    router.get('/discipline-records', {}, { preserveScroll: true, preserveState: true });
                                }} variant="outline">
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Discipline Records Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Discipline Records</CardTitle>
                        <CardDescription>Track disciplinary actions and incidents</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Incident Date</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Action Taken</TableHead>
                                    <TableHead>Severity</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {disciplineRecords.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            No discipline records found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    disciplineRecords.data.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell className="font-medium">
                                                {record.staff
                                                    ? `${record.staff.first_name} ${record.staff.last_name}`
                                                    : 'N/A'}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(record.incident_date).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="max-w-md truncate">
                                                {record.incident_description}
                                            </TableCell>
                                            <TableCell>{record.disciplinary_action}</TableCell>
                                            <TableCell>{getSeverityBadge(record.severity)}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Link href={`/discipline-records/${record.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/discipline-records/${record.id}/edit`}>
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
                                    ))
                                )}
                            </TableBody>
                        </Table>

                        {/* Pagination */}
                        {disciplineRecords.links && disciplineRecords.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {disciplineRecords.from} to {disciplineRecords.to} of {disciplineRecords.total} results
                                </div>
                                <div className="flex gap-2">
                                    {disciplineRecords.links.map((link, idx) => (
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

