import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Calendar, DollarSign, CreditCard } from 'lucide-react';

interface Payment {
    id: number;
    payment_date: string;
    amount: number;
    currency: string;
    payment_method: string;
    transaction_id: string;
    status: string;
    reference_number: string;
    notes: string;
    invoice: { invoice_number: string } | null;
    financialAccount: { account_name: string } | null;
    recordedBy: { name: string } | null;
}

interface Props {
    payment: Payment;
}

export default function Show({ payment }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/payments">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Payment Record
                        </h2>
                    </div>
                    <Link href={`/payments/${payment.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Payment Record" />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Payment Details</CardTitle>
                    <CardDescription>Payment transaction information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Payment Date
                            </p>
                            <p className="text-lg">{new Date(payment.payment_date).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <DollarSign className="h-4 w-4" />
                                Amount
                            </p>
                            <p className="text-lg font-semibold">
                                {payment.currency} {payment.amount.toLocaleString()}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <CreditCard className="h-4 w-4" />
                                Payment Method
                            </p>
                            <p className="text-lg capitalize">
                                {payment.payment_method.replace('_', ' ')}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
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
                        </div>
                        {payment.invoice && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Invoice</p>
                                <p className="text-lg">{payment.invoice.invoice_number}</p>
                            </div>
                        )}
                        {payment.financialAccount && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Account</p>
                                <p className="text-lg">{payment.financialAccount.account_name}</p>
                            </div>
                        )}
                        {payment.transaction_id && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Transaction ID</p>
                                <p className="text-lg">{payment.transaction_id}</p>
                            </div>
                        )}
                        {payment.reference_number && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Reference Number</p>
                                <p className="text-lg">{payment.reference_number}</p>
                            </div>
                        )}
                        {payment.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{payment.notes}</p>
                            </div>
                        )}
                        {payment.recordedBy && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Recorded By</p>
                                <p className="text-lg">{payment.recordedBy.name}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

