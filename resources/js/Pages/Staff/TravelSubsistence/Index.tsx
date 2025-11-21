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

interface TravelSubsistence {
    id: number;
    staff_id: number;
    type: string;
    destination?: string;
    purpose: string;
    start_date: string;
    end_date: string;
    number_of_days: number;
    daily_rate?: number;
    total_amount?: number;
    status: string;
    currency: string;
    staff?: Staff;
}

interface Props {
    travelSubsistence: PaginatedData<TravelSubsistence>;
    staff: Staff[];
    noFarm?: boolean;
    filters?: {
        status?: string;
        staff_id?: string;
        type?: string;
    };
}

export default function Index({ travelSubsistence, staff = [], noFarm = false, filters = {} }: Props) {
    const [localFilters, setLocalFilters] = useState({
        status: filters.status || '',
        staff_id: filters.staff_id || '',
        type: filters.type || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this travel/subsistence request?')) {
            router.delete(`/travel-subsistence/${id}`);
        }
    };

    const applyFilters = () => {
        router.get('/travel-subsistence', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            'pending': 'bg-yellow-100 text-yellow-800',
            'approved': 'bg-green-100 text-green-800',
            'rejected': 'bg-red-100 text-red-800',
            'paid': 'bg-blue-100 text-blue-800',
            'cancelled': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
                {status.toUpperCase()}
            </Badge>
        );
    };

    const formatCurrency = (amount?: number, currency: string = 'USD') => {
        if (amount === undefined || amount === null) return '-';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
        }).format(amount);
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout fullWidth>
                <Head title="Travel & Subsistence" />
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">Please select a farm to view travel & subsistence requests.</p>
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
                            Travel & Subsistence
                        </h2>
                    </div>
                    <Link href="/travel-subsistence/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            New Request
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Travel & Subsistence" />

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
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="approved">Approved</SelectItem>
                                        <SelectItem value="rejected">Rejected</SelectItem>
                                        <SelectItem value="paid">Paid</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="text-sm font-medium mb-2 block">Type</label>
                                <Select
                                    value={localFilters.type}
                                    onValueChange={(value) => setLocalFilters({ ...localFilters, type: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Types" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="travel">Travel</SelectItem>
                                        <SelectItem value="subsistence">Subsistence</SelectItem>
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
                                    setLocalFilters({ status: '', staff_id: '', type: '' });
                                    router.get('/travel-subsistence', {}, { preserveScroll: true, preserveState: true });
                                }} variant="outline">
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Travel/Subsistence Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Travel & Subsistence Requests</CardTitle>
                        <CardDescription>Track employee travel and subsistence allowances</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Destination</TableHead>
                                    <TableHead>Purpose</TableHead>
                                    <TableHead>Dates</TableHead>
                                    <TableHead>Days</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {travelSubsistence.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                                            No travel/subsistence requests found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    travelSubsistence.data.map((request) => (
                                        <TableRow key={request.id}>
                                            <TableCell className="font-medium">
                                                {request.staff
                                                    ? `${request.staff.first_name} ${request.staff.last_name}`
                                                    : 'N/A'}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className="capitalize">
                                                    {request.type}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{request.destination || '-'}</TableCell>
                                            <TableCell className="max-w-xs truncate">{request.purpose}</TableCell>
                                            <TableCell>
                                                {new Date(request.start_date).toLocaleDateString()} - {' '}
                                                {new Date(request.end_date).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>{request.number_of_days} days</TableCell>
                                            <TableCell>{formatCurrency(request.total_amount, request.currency)}</TableCell>
                                            <TableCell>{getStatusBadge(request.status)}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Link href={`/travel-subsistence/${request.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/travel-subsistence/${request.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(request.id)}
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
                        {travelSubsistence.links && travelSubsistence.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {travelSubsistence.from} to {travelSubsistence.to} of {travelSubsistence.total} results
                                </div>
                                <div className="flex gap-2">
                                    {travelSubsistence.links.map((link, idx) => (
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

