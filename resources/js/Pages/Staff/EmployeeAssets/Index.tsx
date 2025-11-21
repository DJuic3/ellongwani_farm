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

interface EmployeeAsset {
    id: number;
    staff_id: number;
    asset_name: string;
    serial_number?: string;
    asset_type?: string;
    assignment_date: string;
    return_date?: string;
    condition: string;
    status: string;
    staff?: Staff;
}

interface Props {
    assets: PaginatedData<EmployeeAsset>;
    staff: Staff[];
    noFarm?: boolean;
    filters?: {
        status?: string;
        staff_id?: string;
        asset_type?: string;
    };
}

export default function Index({ assets, staff = [], noFarm = false, filters = {} }: Props) {
    const [localFilters, setLocalFilters] = useState({
        status: filters.status || 'all',
        staff_id: filters.staff_id || 'all',
        asset_type: filters.asset_type || 'all',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this asset record?')) {
            router.delete(`/employee-assets/${id}`);
        }
    };

    const applyFilters = () => {
        const filtersToSend: Record<string, string> = {};
        if (localFilters.status && localFilters.status !== 'all') {
            filtersToSend.status = localFilters.status;
        }
        if (localFilters.staff_id && localFilters.staff_id !== 'all') {
            filtersToSend.staff_id = localFilters.staff_id;
        }
        if (localFilters.asset_type && localFilters.asset_type !== 'all') {
            filtersToSend.asset_type = localFilters.asset_type;
        }
        router.get('/employee-assets', filtersToSend, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            'assigned': 'bg-blue-100 text-blue-800',
            'returned': 'bg-green-100 text-green-800',
            'lost': 'bg-red-100 text-red-800',
            'damaged': 'bg-orange-100 text-orange-800',
        };
        return (
            <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
                {status.toUpperCase()}
            </Badge>
        );
    };

    const getConditionBadge = (condition: string) => {
        const variants: Record<string, string> = {
            'excellent': 'bg-green-100 text-green-800',
            'good': 'bg-blue-100 text-blue-800',
            'fair': 'bg-yellow-100 text-yellow-800',
            'poor': 'bg-orange-100 text-orange-800',
            'damaged': 'bg-red-100 text-red-800',
        };
        return (
            <Badge className={variants[condition] || 'bg-gray-100 text-gray-800'}>
                {condition.toUpperCase()}
            </Badge>
        );
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout fullWidth>
                <Head title="Employee Assets" />
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">Please select a farm to view employee assets.</p>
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
                            Employee Assets
                        </h2>
                    </div>
                    <Link href="/employee-assets/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Assign Asset
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Employee Assets" />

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
                                    value={localFilters.status || 'all'}
                                    onValueChange={(value) => setLocalFilters({ ...localFilters, status: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Statuses</SelectItem>
                                        <SelectItem value="assigned">Assigned</SelectItem>
                                        <SelectItem value="returned">Returned</SelectItem>
                                        <SelectItem value="lost">Lost</SelectItem>
                                        <SelectItem value="damaged">Damaged</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <label className="text-sm font-medium mb-2 block">Employee</label>
                                <Select
                                    value={localFilters.staff_id || 'all'}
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
                                <label className="text-sm font-medium mb-2 block">Asset Type</label>
                                <Select
                                    value={localFilters.asset_type || 'all'}
                                    onValueChange={(value) => setLocalFilters({ ...localFilters, asset_type: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Types" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="laptop">Laptop</SelectItem>
                                        <SelectItem value="phone">Phone</SelectItem>
                                        <SelectItem value="tablet">Tablet</SelectItem>
                                        <SelectItem value="equipment">Equipment</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-end gap-2">
                                <Button onClick={applyFilters} className="flex-1">
                                    Apply
                                </Button>
                                <Button onClick={() => {
                                    setLocalFilters({ status: 'all', staff_id: 'all', asset_type: 'all' });
                                    router.get('/employee-assets', {}, { preserveScroll: true, preserveState: true });
                                }} variant="outline">
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Assets Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Employee Assets</CardTitle>
                        <CardDescription>Track assets assigned to employees</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Asset Name</TableHead>
                                    <TableHead>Serial Number</TableHead>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Assignment Date</TableHead>
                                    <TableHead>Condition</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {assets.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                            No assets found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    assets.data.map((asset) => (
                                        <TableRow key={asset.id}>
                                            <TableCell className="font-medium">{asset.asset_name}</TableCell>
                                            <TableCell>{asset.serial_number || '-'}</TableCell>
                                            <TableCell>
                                                {asset.staff
                                                    ? `${asset.staff.first_name} ${asset.staff.last_name}`
                                                    : 'N/A'}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(asset.assignment_date).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>{getConditionBadge(asset.condition)}</TableCell>
                                            <TableCell>{getStatusBadge(asset.status)}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Link href={`/employee-assets/${asset.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/employee-assets/${asset.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(asset.id)}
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
                        {assets.links && assets.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {assets.from} to {assets.to} of {assets.total} results
                                </div>
                                <div className="flex gap-2">
                                    {assets.links.map((link, idx) => (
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

