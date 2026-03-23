import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Plus, Eye, Edit, Trash2, Users, Clock, Award, TrendingUp, UserCheck, UserX, DollarSign, Calendar, Filter, Search, Mail } from 'lucide-react';
import { PaginatedData } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import { Textarea } from '@/Components/ui/textarea';
import { toast } from 'sonner';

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

    const [positionDialogOpen, setPositionDialogOpen] = useState(false);
    const [departmentDialogOpen, setDepartmentDialogOpen] = useState(false);
    const [positionForm, setPositionForm] = useState({ name: '', description: '' });
    const [departmentForm, setDepartmentForm] = useState({ name: '', description: '' });
    const [localPositions, setLocalPositions] = useState<Position[]>(positions);
    const [localDepartments, setLocalDepartments] = useState<Department[]>(departments);
    const [creatingPosition, setCreatingPosition] = useState(false);
    const [creatingDepartment, setCreatingDepartment] = useState(false);
    const [selectedStaffIds, setSelectedStaffIds] = useState<number[]>([]);
    const [bulkEmailDialogOpen, setBulkEmailDialogOpen] = useState(false);
    const {
        data: bulkEmailData,
        setData: setBulkEmailData,
        post: postBulkEmail,
        processing: sendingBulkEmail,
        errors: bulkEmailErrors,
        reset: resetBulkEmail,
    } = useForm({
        staff_ids: [] as number[],
        subject: '',
        message: '',
        bulk_email: '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this staff member?')) {
            router.delete(`/staff/${id}`);
        }
    };

    const allVisibleSelected = staff.data.length > 0 && staff.data.every((member) => selectedStaffIds.includes(member.id));

    const toggleSelectAllVisible = (checked: boolean) => {
        if (checked) {
            setSelectedStaffIds(staff.data.map((member) => member.id));
            return;
        }
        setSelectedStaffIds([]);
    };

    const toggleSelectStaff = (staffId: number, checked: boolean) => {
        setSelectedStaffIds((prev) => {
            if (checked) {
                if (prev.includes(staffId)) {
                    return prev;
                }
                return [...prev, staffId];
            }
            return prev.filter((id) => id !== staffId);
        });
    };

    const openBulkEmailDialog = () => {
        if (selectedStaffIds.length === 0) {
            toast.error('Select at least one staff member first.');
            return;
        }
        setBulkEmailDialogOpen(true);
    };

    const submitBulkEmail = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        postBulkEmail('/staff/send-bulk-email', {
            preserveScroll: true,
            onBefore: () => {
                setBulkEmailData('staff_ids', selectedStaffIds);
                return true;
            },
            onSuccess: () => {
                setBulkEmailDialogOpen(false);
                resetBulkEmail();
                setSelectedStaffIds([]);
            },
        });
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

    const handleCreatePosition = async () => {
        if (!positionForm.name.trim()) {
            toast.error('Position name is required');
            return;
        }

        setCreatingPosition(true);
        try {
            const response = await window.axios.post('/positions', positionForm);
            if (response.data.success) {
                setLocalPositions([...localPositions, response.data.position]);
                setPositionForm({ name: '', description: '' });
                setPositionDialogOpen(false);
                toast.success('Position created successfully');
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to create position');
        } finally {
            setCreatingPosition(false);
        }
    };

    const handleCreateDepartment = async () => {
        if (!departmentForm.name.trim()) {
            toast.error('Department name is required');
            return;
        }

        setCreatingDepartment(true);
        try {
            const response = await window.axios.post('/departments', departmentForm);
            if (response.data.success) {
                setLocalDepartments([...localDepartments, response.data.department]);
                setDepartmentForm({ name: '', description: '' });
                setDepartmentDialogOpen(false);
                toast.success('Department created successfully');
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to create department');
        } finally {
            setCreatingDepartment(false);
        }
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
                                    <div className="flex gap-2">
                                        <div className="flex-1">
                                            <Select
                                                value={localFilters.position_id}
                                                onValueChange={(value) => handleInputChange('position_id', value)}
                                            >
                                                <SelectTrigger id="position_id">
                                                    <SelectValue placeholder="All positions" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {localPositions.map((position) => (
                                                        <SelectItem key={position.id} value={String(position.id)}>
                                                            {position.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            onClick={() => setPositionDialogOpen(true)}
                                            title="Create new position"
                                        >
                                            <Plus className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="department_id">Department</Label>
                                    <div className="flex gap-2">
                                        <div className="flex-1">
                                            <Select
                                                value={localFilters.department_id}
                                                onValueChange={(value) => handleInputChange('department_id', value)}
                                            >
                                                <SelectTrigger id="department_id">
                                                    <SelectValue placeholder="All departments" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {localDepartments.map((department) => (
                                                        <SelectItem key={department.id} value={String(department.id)}>
                                                            {department.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            onClick={() => setDepartmentDialogOpen(true)}
                                            title="Create new department"
                                        >
                                            <Plus className="h-4 w-4" />
                                        </Button>
                                    </div>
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
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Staff Members</CardTitle>
                                <CardDescription>
                                    Manage your farm staff and track their information
                                </CardDescription>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={openBulkEmailDialog}
                                disabled={selectedStaffIds.length === 0}
                            >
                                <Mail className="h-4 w-4 mr-2" />
                                Send Bulk Email ({selectedStaffIds.length})
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-12">
                                            <input
                                                type="checkbox"
                                                checked={allVisibleSelected}
                                                onChange={(e) => toggleSelectAllVisible(e.target.checked)}
                                                aria-label="Select all visible staff"
                                            />
                                        </TableHead>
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
                                            <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                                No staff found. Create your first staff member to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        staff.data.map((member) => (
                                            <TableRow key={member.id}>
                                                <TableCell>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedStaffIds.includes(member.id)}
                                                        onChange={(e) => toggleSelectStaff(member.id, e.target.checked)}
                                                        aria-label={`Select ${member.first_name} ${member.last_name}`}
                                                    />
                                                </TableCell>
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

                    {/* Create Position Dialog */}
                    <Dialog open={positionDialogOpen} onOpenChange={setPositionDialogOpen}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create New Position</DialogTitle>
                                <DialogDescription>
                                    Add a new position to your organization.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="position_name">Position Name *</Label>
                                    <Input
                                        id="position_name"
                                        value={positionForm.name}
                                        onChange={(e) => setPositionForm({ ...positionForm, name: e.target.value })}
                                        placeholder="e.g., Farm Manager, Field Worker"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="position_description">Description</Label>
                                    <Textarea
                                        id="position_description"
                                        value={positionForm.description}
                                        onChange={(e) => setPositionForm({ ...positionForm, description: e.target.value })}
                                        placeholder="Optional description of the position"
                                        rows={3}
                                    />
                                </div>
                                <div className="flex justify-end gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setPositionDialogOpen(false);
                                            setPositionForm({ name: '', description: '' });
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                    <Button onClick={handleCreatePosition} disabled={creatingPosition}>
                                        {creatingPosition ? 'Creating...' : 'Create Position'}
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>

                    {/* Create Department Dialog */}
                    <Dialog open={departmentDialogOpen} onOpenChange={setDepartmentDialogOpen}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create New Department</DialogTitle>
                                <DialogDescription>
                                    Add a new department to your organization.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="department_name">Department Name *</Label>
                                    <Input
                                        id="department_name"
                                        value={departmentForm.name}
                                        onChange={(e) => setDepartmentForm({ ...departmentForm, name: e.target.value })}
                                        placeholder="e.g., Operations, Administration"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="department_description">Description</Label>
                                    <Textarea
                                        id="department_description"
                                        value={departmentForm.description}
                                        onChange={(e) => setDepartmentForm({ ...departmentForm, description: e.target.value })}
                                        placeholder="Optional description of the department"
                                        rows={3}
                                    />
                                </div>
                                <div className="flex justify-end gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setDepartmentDialogOpen(false);
                                            setDepartmentForm({ name: '', description: '' });
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                    <Button onClick={handleCreateDepartment} disabled={creatingDepartment}>
                                        {creatingDepartment ? 'Creating...' : 'Create Department'}
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={bulkEmailDialogOpen} onOpenChange={setBulkEmailDialogOpen}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Send Bulk Email</DialogTitle>
                                <DialogDescription>
                                    Send one email to {selectedStaffIds.length} selected staff member(s).
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={submitBulkEmail} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="bulk-subject">Subject</Label>
                                    <Input
                                        id="bulk-subject"
                                        value={bulkEmailData.subject}
                                        onChange={(e) => setBulkEmailData('subject', e.target.value)}
                                        placeholder="Email subject"
                                        required
                                    />
                                    {bulkEmailErrors.subject && (
                                        <p className="text-sm text-red-600">{bulkEmailErrors.subject}</p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="bulk-message">Message</Label>
                                    <Textarea
                                        id="bulk-message"
                                        value={bulkEmailData.message}
                                        onChange={(e) => setBulkEmailData('message', e.target.value)}
                                        placeholder="Type your message..."
                                        rows={8}
                                        required
                                    />
                                    {bulkEmailErrors.message && (
                                        <p className="text-sm text-red-600">{bulkEmailErrors.message}</p>
                                    )}
                                    {bulkEmailErrors.bulk_email && (
                                        <p className="text-sm text-red-600">{bulkEmailErrors.bulk_email}</p>
                                    )}
                                </div>
                                <div className="flex justify-end gap-2">
                                    <Button type="button" variant="outline" onClick={() => setBulkEmailDialogOpen(false)}>
                                        Cancel
                                    </Button>
                                    <Button type="submit" disabled={sendingBulkEmail || selectedStaffIds.length === 0}>
                                        {sendingBulkEmail ? 'Sending...' : 'Send Email'}
                                    </Button>
                                </div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            )}
        </AuthenticatedLayout>
    );
}

