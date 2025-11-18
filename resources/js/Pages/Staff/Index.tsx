import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Plus, Eye, Edit, Trash2, Users, Clock, Award, TrendingUp, UserCheck, UserX, DollarSign, Calendar, Filter, Search } from 'lucide-react';
import { PaginatedData } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useState } from 'react';

interface Position {
    id: number;
    name: string;
}

interface Department {
    id: number;
    name: string;
}

interface Farm {
    id: number;
    name: string;
}

interface Staff {
    id: number;
    employee_id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    position?: Position;
    department?: Department;
    farm?: Farm;
    employment_type: string;
    wage_type: string;
    status: string;
}

interface StaffStats {
    total_staff: number;
    active_staff: number;
    inactive_staff: number;
    new_hires_30_days: number;
    avg_tenure_months: number;
    avg_wage: number;
}

interface BreakdownItem {
    label: string;
    count: number;
}

interface FilterOption {
    value: string;
    label: string;
}

interface Props {
    staff: PaginatedData<Staff>;
    stats?: StaffStats;
    employmentBreakdown?: BreakdownItem[];
    departmentBreakdown?: BreakdownItem[];
    noFarm?: boolean;
    filters?: {
        search?: string;
        status?: string;
        employment_type?: string;
        position_id?: string;
        department_id?: string;
    };
    statusOptions?: FilterOption[];
    employmentTypeOptions?: FilterOption[];
    positions?: Position[];
    departments?: Department[];
}

const formatNumber = (value?: number) => {
    if (value === undefined || value === null) {
        return '0';
    }
    return new Intl.NumberFormat().format(value);
};

const getPercentageWidth = (count: number, total?: number) => {
    if (!total || total === 0) {
        return '0%';
    }
    return `${Math.min(100, (count / total) * 100).toFixed(0)}%`;
};

export default function Index({
    staff,
    stats,
    employmentBreakdown = [],
    departmentBreakdown = [],
    noFarm,
    filters = {},
    statusOptions = [],
    employmentTypeOptions = [],
    positions = [],
    departments = [],
}: Props) {
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        status: filters.status || '',
        employment_type: filters.employment_type || '',
        position_id: filters.position_id || '',
        department_id: filters.department_id || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this staff member?')) {
            router.delete(`/staff/${id}`);
        }
    };

    const handleInputChange = (field: keyof typeof localFilters, value: string) => {
        setLocalFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const applyFilters = () => {
        router.get('/staff', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        const cleared = {
            search: '',
            status: '',
            employment_type: '',
            position_id: '',
            department_id: '',
        };
        setLocalFilters(cleared);
        router.get('/staff', {}, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const COLORS = ['#6366F1', '#22C55E', '#F97316', '#14B8A6', '#EC4899', '#8B5CF6'];

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Human Resources</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Staff Management
                        </h2>
                    </div>
                    <Link href="/staff/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Staff
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Staff" />

            {noFarm ? (
                <div className="px-4 py-12 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view staff.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
                                    <Users className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stats.total_staff}</div>
                                    <p className="text-xs text-muted-foreground">All employees</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Active</CardTitle>
                                    <UserCheck className="h-4 w-4 text-green-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-green-600">{stats.active_staff}</div>
                                    <p className="text-xs text-muted-foreground">Currently working</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Inactive</CardTitle>
                                    <UserX className="h-4 w-4 text-gray-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-gray-600">{stats.inactive_staff}</div>
                                    <p className="text-xs text-muted-foreground">Not active</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">New Hires</CardTitle>
                                    <TrendingUp className="h-4 w-4 text-blue-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-blue-600">{stats.new_hires_30_days}</div>
                                    <p className="text-xs text-muted-foreground">Last 30 days</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Avg Tenure</CardTitle>
                                    <Clock className="h-4 w-4 text-purple-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-purple-600">{(stats.avg_tenure_months || 0).toFixed(1)}</div>
                                    <p className="text-xs text-muted-foreground">Months</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Avg Wage</CardTitle>
                                    <DollarSign className="h-4 w-4 text-emerald-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-emerald-600">{formatNumber(stats.avg_wage)}</div>
                                    <p className="text-xs text-muted-foreground">Per period</p>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Charts */}
                    {(employmentBreakdown.length > 0 || departmentBreakdown.length > 0) && (
                        <div className="grid gap-4 lg:grid-cols-2">
                            {employmentBreakdown.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Employment Type</CardTitle>
                                        <CardDescription>Distribution by employment type</CardDescription>
                                    </CardHeader>
                                    <CardContent className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={employmentBreakdown}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="label" />
                                                <YAxis />
                                                <Tooltip />
                                                <Bar dataKey="count" fill="#6366F1" />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </CardContent>
                                </Card>
                            )}

                            {departmentBreakdown.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Department</CardTitle>
                                        <CardDescription>Distribution by department</CardDescription>
                                    </CardHeader>
                                    <CardContent className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={departmentBreakdown}
                                                    dataKey="count"
                                                    nameKey="label"
                                                    cx="50%"
                                                    cy="50%"
                                                    outerRadius={80}
                                                    label
                                                >
                                                    {departmentBreakdown.map((_, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                                <Legend />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    )}

                    {/* Filters */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Filter className="h-5 w-5" />
                                Filters
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                                <div className="space-y-2">
                                    <Label htmlFor="search">Search</Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="search"
                                            placeholder="Name, email, ID, phone..."
                                            value={localFilters.search}
                                            onChange={(e) => handleInputChange('search', e.target.value)}
                                            className="pl-9"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select
                                        value={localFilters.status}
                                        onValueChange={(value) => handleInputChange('status', value)}
                                    >
                                        <SelectTrigger id="status">
                                            <SelectValue placeholder="All statuses" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">All statuses</SelectItem>
                                            {statusOptions.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="employment_type">Employment Type</Label>
                                    <Select
                                        value={localFilters.employment_type}
                                        onValueChange={(value) => handleInputChange('employment_type', value)}
                                    >
                                        <SelectTrigger id="employment_type">
                                            <SelectValue placeholder="All types" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">All types</SelectItem>
                                            {employmentTypeOptions.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="position_id">Position</Label>
                                    <Select
                                        value={localFilters.position_id}
                                        onValueChange={(value) => handleInputChange('position_id', value)}
                                    >
                                        <SelectTrigger id="position_id">
                                            <SelectValue placeholder="All positions" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">All positions</SelectItem>
                                            {positions.map((position) => (
                                                <SelectItem key={position.id} value={String(position.id)}>
                                                    {position.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="department_id">Department</Label>
                                    <Select
                                        value={localFilters.department_id}
                                        onValueChange={(value) => handleInputChange('department_id', value)}
                                    >
                                        <SelectTrigger id="department_id">
                                            <SelectValue placeholder="All departments" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">All departments</SelectItem>
                                            {departments.map((department) => (
                                                <SelectItem key={department.id} value={String(department.id)}>
                                                    {department.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex items-end gap-2">
                                    <Button onClick={applyFilters} className="flex-1">
                                        Apply
                                    </Button>
                                    <Button onClick={resetFilters} variant="outline">
                                        Reset
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Staff Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Staff Members</CardTitle>
                            <CardDescription>
                                Manage your farm staff and track their information
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Employee ID</TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Position</TableHead>
                                        <TableHead>Department</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {staff.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No staff found. Create your first staff member to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        staff.data.map((member) => (
                                            <TableRow key={member.id}>
                                                <TableCell className="font-medium">{member.employee_id || '-'}</TableCell>
                                                <TableCell>{member.first_name} {member.last_name}</TableCell>
                                                <TableCell>{member.position?.name || '-'}</TableCell>
                                                <TableCell>{member.department?.name || '-'}</TableCell>
                                                <TableCell className="capitalize">{member.employment_type}</TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        member.status === 'active' 
                                                            ? 'bg-green-100 text-green-800' 
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {member.status}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/staff/${member.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/staff/${member.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleDelete(member.id)}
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

                            {staff.links && staff.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {staff.from} to {staff.to} of {staff.total} staff members
                                    </div>
                                    <div className="flex gap-2">
                                        {staff.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`px-3 py-2 rounded ${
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

