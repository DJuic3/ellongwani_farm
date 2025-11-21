import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import { ArrowLeft, Edit, DollarSign, Calendar, TrendingUp, TrendingDown } from 'lucide-react';

interface Staff {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
}

interface SalaryLog {
    id: number;
    staff_id: number;
    base_salary: number;
    previous_salary?: number;
    adjustment_amount?: number;
    adjustment_type?: string;
    adjustment_reason?: string;
    effective_date: string;
    status: string;
    currency: string;
    approved_at?: string;
    notes?: string;
    staff?: Staff;
}

interface Props {
    salaryLog: SalaryLog;
}

export default function Show({ salaryLog }: Props) {
    const formatCurrency = (amount?: number, currency: string = 'USD') => {
        if (amount === undefined || amount === null) return '-';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
        }).format(amount);
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            'draft': 'bg-gray-100 text-gray-800',
            'pending_approval': 'bg-yellow-100 text-yellow-800',
            'approved': 'bg-green-100 text-green-800',
            'rejected': 'bg-red-100 text-red-800',
            'active': 'bg-blue-100 text-blue-800',
        };
        return (
            <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
                {status.replace('_', ' ').toUpperCase()}
            </Badge>
        );
    };

    const getAdjustmentIcon = (type?: string) => {
        if (type === 'increase' || type === 'promotion') {
            return <TrendingUp className="h-4 w-4 text-green-600" />;
        }
        if (type === 'decrease' || type === 'demotion') {
            return <TrendingDown className="h-4 w-4 text-red-600" />;
        }
        return null;
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/salary-logs">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold leading-tight text-gray-900">
                                Salary Log
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {salaryLog.staff
                                    ? `${salaryLog.staff.first_name} ${salaryLog.staff.last_name}`
                                    : 'Employee Salary'}
                            </p>
                        </div>
                    </div>
                    <Link href={`/salary-logs/${salaryLog.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Salary Log" />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Summary Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Base Salary</CardDescription>
                            <CardTitle className="text-2xl">
                                {formatCurrency(salaryLog.base_salary, salaryLog.currency)}
                            </CardTitle>
                        </CardHeader>
                    </Card>
                    {salaryLog.previous_salary && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardDescription>Previous Salary</CardDescription>
                                <CardTitle className="text-2xl">
                                    {formatCurrency(salaryLog.previous_salary, salaryLog.currency)}
                                </CardTitle>
                            </CardHeader>
                        </Card>
                    )}
                    {salaryLog.adjustment_amount && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardDescription className="flex items-center gap-2">
                                    Adjustment
                                    {getAdjustmentIcon(salaryLog.adjustment_type)}
                                </CardDescription>
                                <CardTitle className="text-2xl">
                                    {salaryLog.adjustment_type === 'increase' || salaryLog.adjustment_type === 'promotion' ? '+' : '-'}
                                    {formatCurrency(Math.abs(salaryLog.adjustment_amount), salaryLog.currency)}
                                </CardTitle>
                            </CardHeader>
                        </Card>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Salary Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <DollarSign className="h-5 w-5" />
                                Salary Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Employee</p>
                                <p className="text-base font-semibold">
                                    {salaryLog.staff
                                        ? `${salaryLog.staff.first_name} ${salaryLog.staff.last_name} (${salaryLog.staff.employee_id})`
                                        : 'N/A'}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Base Salary</p>
                                <p className="text-base font-semibold">
                                    {formatCurrency(salaryLog.base_salary, salaryLog.currency)}
                                </p>
                            </div>
                            {salaryLog.previous_salary && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Previous Salary</p>
                                        <p className="text-base">
                                            {formatCurrency(salaryLog.previous_salary, salaryLog.currency)}
                                        </p>
                                    </div>
                                </>
                            )}
                            {salaryLog.adjustment_amount && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Adjustment</p>
                                        <div className="flex items-center gap-2">
                                            {getAdjustmentIcon(salaryLog.adjustment_type)}
                                            <p className="text-base">
                                                {salaryLog.adjustment_type ? `${salaryLog.adjustment_type.toUpperCase()}: ` : ''}
                                                {formatCurrency(Math.abs(salaryLog.adjustment_amount), salaryLog.currency)}
                                            </p>
                                        </div>
                                    </div>
                                </>
                            )}
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status</p>
                                <div className="mt-1">{getStatusBadge(salaryLog.status)}</div>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Currency</p>
                                <p className="text-base">{salaryLog.currency}</p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Dates & Notes */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                Dates & Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Effective Date</p>
                                <p className="text-base">
                                    {new Date(salaryLog.effective_date).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                            {salaryLog.approved_at && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Approved At</p>
                                        <p className="text-base">
                                            {new Date(salaryLog.approved_at).toLocaleDateString('en-US', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </>
                            )}
                            {salaryLog.adjustment_reason && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Adjustment Reason</p>
                                        <p className="text-base whitespace-pre-wrap">{salaryLog.adjustment_reason}</p>
                                    </div>
                                </>
                            )}
                            {salaryLog.notes && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                                        <p className="text-base whitespace-pre-wrap">{salaryLog.notes}</p>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

