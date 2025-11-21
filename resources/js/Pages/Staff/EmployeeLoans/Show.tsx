import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import { ArrowLeft, Edit, DollarSign, Calendar, FileText, TrendingDown } from 'lucide-react';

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
    total_paid?: number;
    status: string;
    application_date: string;
    approval_date?: string;
    disbursement_date?: string;
    first_payment_date?: string;
    loan_purpose: string;
    notes?: string;
    staff?: Staff;
}

interface Props {
    loan: EmployeeLoan;
}

export default function Show({ loan }: Props) {
    const formatCurrency = (amount?: number) => {
        if (amount === undefined || amount === null) return '-';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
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

    const paymentProgress = loan.loan_amount && loan.total_paid
        ? (loan.total_paid / loan.loan_amount) * 100
        : 0;

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/employee-loans">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold leading-tight text-gray-900">
                                {loan.loan_number}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Loan Details
                            </p>
                        </div>
                    </div>
                    <Link href={`/employee-loans/${loan.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Loan: ${loan.loan_number}`} />

            <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Summary Cards */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Loan Amount</CardDescription>
                            <CardTitle className="text-2xl">{formatCurrency(loan.loan_amount)}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Monthly Payment</CardDescription>
                            <CardTitle className="text-2xl">{formatCurrency(loan.monthly_payment)}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Remaining Balance</CardDescription>
                            <CardTitle className="text-2xl">{formatCurrency(loan.remaining_balance)}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Total Paid</CardDescription>
                            <CardTitle className="text-2xl">{formatCurrency(loan.total_paid)}</CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                {/* Payment Progress */}
                {loan.status === 'active' && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Progress</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium">Repayment Progress</span>
                                    <span className="text-sm text-muted-foreground">
                                        {paymentProgress.toFixed(1)}%
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3">
                                    <div
                                        className="bg-blue-600 h-3 rounded-full transition-all"
                                        style={{ width: `${paymentProgress}%` }}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Loan Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <DollarSign className="h-5 w-5" />
                                Loan Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Employee</p>
                                <p className="text-base font-semibold">
                                    {loan.staff
                                        ? `${loan.staff.first_name} ${loan.staff.last_name} (${loan.staff.employee_id})`
                                        : 'N/A'}
                                </p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Loan Number</p>
                                <p className="text-base font-semibold">{loan.loan_number}</p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status</p>
                                <div className="mt-1">{getStatusBadge(loan.status)}</div>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Loan Amount</p>
                                <p className="text-base font-semibold">{formatCurrency(loan.loan_amount)}</p>
                            </div>
                            {loan.interest_rate !== null && loan.interest_rate !== undefined && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Interest Rate</p>
                                        <p className="text-base">{loan.interest_rate}%</p>
                                    </div>
                                </>
                            )}
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Repayment Period</p>
                                <p className="text-base">{loan.repayment_period_months} months</p>
                            </div>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Monthly Payment</p>
                                <p className="text-base font-semibold">{formatCurrency(loan.monthly_payment)}</p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Dates & Purpose */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                Dates & Purpose
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Application Date</p>
                                <p className="text-base">
                                    {new Date(loan.application_date).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                            {loan.approval_date && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Approval Date</p>
                                        <p className="text-base">
                                            {new Date(loan.approval_date).toLocaleDateString('en-US', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </>
                            )}
                            {loan.disbursement_date && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Disbursement Date</p>
                                        <p className="text-base">
                                            {new Date(loan.disbursement_date).toLocaleDateString('en-US', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </>
                            )}
                            {loan.first_payment_date && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">First Payment Date</p>
                                        <p className="text-base">
                                            {new Date(loan.first_payment_date).toLocaleDateString('en-US', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </>
                            )}
                            <Separator />
                            <div>
                                <p className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                                    <FileText className="h-4 w-4" />
                                    Loan Purpose
                                </p>
                                <p className="text-base whitespace-pre-wrap">{loan.loan_purpose}</p>
                            </div>
                            {loan.notes && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">Notes</p>
                                        <p className="text-base whitespace-pre-wrap">{loan.notes}</p>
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

