import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Plus, Eye, Edit, Trash2, CreditCard, DollarSign, CheckCircle, Clock, Filter, Search, Upload } from 'lucide-react';
import { PaginatedData } from '@/types';
import { useState } from 'react';

interface Payment {
    id: number;
    payment_date: string;
    amount: number;
    currency: string;
    payment_method: string;
    status: string;
    notes: string | null;
    financialAccount: { account_name: string } | null;
}

interface Stats {
    total_payments: number;
    total_amount: number;
    completed_payments: number;
    pending_payments: number;
    by_method: Record<string, number>;
}

interface FilterOption {
    value: string;
    label: string;
}

interface Props {
    payments: PaginatedData<Payment>;
    stats?: Stats;
    noFarm?: boolean;
    filters?: {
        search?: string;
        payment_method?: string;
        status?: string;
        from_date?: string;
        to_date?: string;
    };
    paymentMethodOptions?: FilterOption[];
    statusOptions?: FilterOption[];
}

export default function Index({ payments, stats, noFarm, filters = {}, paymentMethodOptions = [], statusOptions = [] }: Props) {
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        payment_method: filters.payment_method || '',
        status: filters.status || '',
        from_date: filters.from_date || '',
        to_date: filters.to_date || '',
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this payment?')) {
            router.delete(`/payments/${id}`);
        }
    };

    const handleInputChange = (field: keyof typeof localFilters, value: string) => {
        setLocalFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const applyFilters = () => {
        router.get('/payments', localFilters, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const resetFilters = () => {
        const cleared = {
            search: '',
            payment_method: '',
            status: '',
            from_date: '',
            to_date: '',
        };
        setLocalFilters(cleared);
        router.get('/payments', {}, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Financial</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Payments
                        </h2>
                    </div>
                    <div className="flex gap-2">
                        <Link href="/payments/import">
                            <Button variant="outline">
                                <Upload className="h-4 w-4 mr-2" />
                                Import Excel
                            </Button>
                        </Link>
                        <Link href="/payments/create">
                            <Button>
                                <Plus className="h-4 w-4 mr-2" />
                                Add Payment
                            </Button>
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Payments" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view payments.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Total Payments</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <CreditCard className="h-6 w-6" />
                                        {stats.total_payments || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Total Amount</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <DollarSign className="h-6 w-6" />
                                        ${(stats.total_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-green-100">Completed</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <CheckCircle className="h-6 w-6" />
                                        {stats.completed_payments || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-amber-100">Pending</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Clock className="h-6 w-6" />
                                        {stats.pending_payments || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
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
                                            placeholder="Reference, transaction ID..."
                                            value={localFilters.search}
                                            onChange={(e) => handleInputChange('search', e.target.value)}
                                            className="pl-9"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="payment_method">Payment Method</Label>
                                    <Select
                                        value={localFilters.payment_method}
                                        onValueChange={(value) => handleInputChange('payment_method', value)}
                                    >
                                        <SelectTrigger id="payment_method">
                                            <SelectValue placeholder="All methods" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {paymentMethodOptions.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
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
                                    <Label htmlFor="from_date">From Date</Label>
                                    <Input
                                        id="from_date"
                                        type="date"
                                        value={localFilters.from_date}
                                        onChange={(e) => handleInputChange('from_date', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="to_date">To Date</Label>
                                    <Input
                                        id="to_date"
                                        type="date"
                                        value={localFilters.to_date}
                                        onChange={(e) => handleInputChange('to_date', e.target.value)}
                                    />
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

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Payment History</CardTitle>
                            <CardDescription>
                                Track all payment transactions
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Item</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Method</TableHead>
                                        <TableHead>Account</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payments.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No payments found. Create your first payment to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        payments.data.map((payment) => {
                                            // Extract item from notes (format: "ITEM | Qty: X | Unit Cost: Y")
                                            const getItemFromNotes = (notes: string | null): string => {
                                                if (!notes) return '-';
                                                // Extract the first part before " | "
                                                const parts = notes.split(' | ');
                                                return parts[0] || '-';
                                            };

                                            return (
                                                <TableRow key={payment.id}>
                                                    <TableCell>
                                                        {new Date(payment.payment_date).toLocaleDateString()}
                                                    </TableCell>
                                                    <TableCell>
                                                        {getItemFromNotes(payment.notes)}
                                                    </TableCell>
                                                    <TableCell className="font-semibold">
                                                        {payment.currency} {Number(payment.amount).toFixed(2)}
                                                    </TableCell>
                                                <TableCell className="capitalize">
                                                    {payment.payment_method.replace('_', ' ')}
                                                </TableCell>
                                                <TableCell>
                                                    {payment.financialAccount?.account_name || '-'}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        payment.status === 'completed' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : payment.status === 'pending'
                                                            ? 'bg-yellow-100 text-yellow-800'
                                                            : payment.status === 'failed'
                                                            ? 'bg-red-100 text-red-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {payment.status}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/payments/${payment.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/payments/${payment.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleDelete(payment.id)}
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

                            {payments.links && payments.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {payments.from} to {payments.to} of {payments.total} payments
                                    </div>
                                    <div className="flex gap-2">
                                        {payments.links.map((link, index) => (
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
