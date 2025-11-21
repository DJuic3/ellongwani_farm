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

interface EmployeeLoan {
    id: number;
    staff_id: number;
    loan_number: string;
    loan_amount: number;
    interest_rate?: number;
    repayment_period_months: number;
    monthly_payment?: number;
    remaining_balance?: number;
    status: string;
    application_date: string;
    staff?: Staff;
}

interface Props {
    loans: PaginatedData<EmployeeLoan>;
    staff: Staff[];
    noFarm?: boolean;
    filters?: {
        status?: string;
        staff_id?: string;
    };
}

export default function Index({ loans, staff = [], noFarm = false, filters = {} }: Props) {
    const [localFilters, setLocalFilters] = useState({
        status: filters.status || '',
        staff_id: filters.staff_id || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this loan record?')) {
            router.delete(`/employee-loans/${id}`);
        }
    };

    const applyFilters = () => {
        router.get('/employee-loans', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            'pending': 'bg-yellow-100 text-yellow-800',
            'approved': 'bg-green-100 text-green-800',
            'active': 'bg-blue-100 text-blue-800',
            'paid': 'bg-gray-100 text-gray-800',
            'defaulted': 'bg-red-100 text-red-800',
            'cancelled': 'bg-gray-100 text-gray-800',
        };
        return (
            <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
                {status.toUpperCase()}
            </Badge>
        );
    };

    const formatCurrency = (amount?: number) => {
        if (amount === undefined || amount === null) return '-';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    if (noFarm) {
        return (
            <AuthenticatedLayout fullWidth>
                <Head title="Employee Loans" />
                <Card>
                    <CardContent className="py-12 text-center">
                        <p className="text-muted-foreground">Please select a farm to view employee loans.</p>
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
                            Employee Loans
                        </h2>
                    </div>
                    <Link href="/employee-loans/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            New Loan Application
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Employee Loans" />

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
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="approved">Approved</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="paid">Paid</SelectItem>
                                        <SelectItem value="defaulted">Defaulted</SelectItem>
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
                                    router.get('/employee-loans', {}, { preserveScroll: true, preserveState: true });
                                }} variant="outline">
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Loans Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Employee Loans</CardTitle>
                        <CardDescription>Track employee loan applications and repayments</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Loan Number</TableHead>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Loan Amount</TableHead>
                                    <TableHead>Interest Rate</TableHead>
                                    <TableHead>Monthly Payment</TableHead>
                                    <TableHead>Remaining Balance</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loans.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                            No loans found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    loans.data.map((loan) => (
                                        <TableRow key={loan.id}>
                                            <TableCell className="font-medium">{loan.loan_number}</TableCell>
                                            <TableCell>
                                                {loan.staff
                                                    ? `${loan.staff.first_name} ${loan.staff.last_name}`
                                                    : 'N/A'}
                                            </TableCell>
                                            <TableCell>{formatCurrency(loan.loan_amount)}</TableCell>
                                            <TableCell>
                                                {loan.interest_rate !== null && loan.interest_rate !== undefined
                                                    ? `${loan.interest_rate}%`
                                                    : '-'}
                                            </TableCell>
                                            <TableCell>{formatCurrency(loan.monthly_payment)}</TableCell>
                                            <TableCell>{formatCurrency(loan.remaining_balance)}</TableCell>
                                            <TableCell>{getStatusBadge(loan.status)}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Link href={`/employee-loans/${loan.id}`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Link href={`/employee-loans/${loan.id}/edit`}>
                                                        <Button variant="ghost" size="icon">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDelete(loan.id)}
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
                        {loans.links && loans.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {loans.from} to {loans.to} of {loans.total} results
                                </div>
                                <div className="flex gap-2">
                                    {loans.links.map((link, idx) => (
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

