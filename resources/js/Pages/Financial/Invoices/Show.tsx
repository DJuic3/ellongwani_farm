import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, Calendar, DollarSign, FileText } from 'lucide-react';

interface Invoice {
    id: number;
    invoice_number: string;
    invoice_date: string;
    due_date: string;
    type: string;
    subtotal: number;
    tax_amount: number;
    discount_amount: number;
    total_amount: number;
    currency: string;
    status: string;
    notes: string;
    customer: { name: string } | null;
    supplier: { name: string } | null;
    payments: Array<{ amount: number; payment_date: string }>;
}

interface Props {
    invoice: Invoice;
}

export default function Show({ invoice }: Props) {
    const paidAmount = invoice.payments?.reduce((sum, payment) => sum + payment.amount, 0) || 0;
    const remaining = invoice.total_amount - paidAmount;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/invoices">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Invoice - {invoice.invoice_number}
                        </h2>
                    </div>
                    <Link href={`/invoices/${invoice.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Invoice: ${invoice.invoice_number}`} />

            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Invoice Details</CardTitle>
                    <CardDescription>Invoice and payment information</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <FileText className="h-4 w-4" />
                                Invoice Number
                            </p>
                            <p className="text-lg font-semibold">{invoice.invoice_number}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Type</p>
                            <p className="text-lg capitalize">{invoice.type}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Invoice Date
                            </p>
                            <p className="text-lg">{new Date(invoice.invoice_date).toLocaleDateString()}</p>
                        </div>
                        {invoice.due_date && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Due Date</p>
                                <p className="text-lg">{new Date(invoice.due_date).toLocaleDateString()}</p>
                            </div>
                        )}
                        {invoice.type === 'sales' && invoice.customer && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Customer</p>
                                <p className="text-lg">{invoice.customer.name}</p>
                            </div>
                        )}
                        {invoice.type === 'purchase' && invoice.supplier && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Supplier</p>
                                <p className="text-lg">{invoice.supplier.name}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <span className={`inline-block px-2 py-1 text-xs rounded ${
                                invoice.status === 'paid' 
                                    ? 'bg-green-100 text-green-800'
                                    : invoice.status === 'overdue'
                                    ? 'bg-red-100 text-red-800'
                                    : invoice.status === 'partial'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                                {invoice.status}
                            </span>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Subtotal</p>
                            <p className="text-lg">
                                {invoice.currency} {invoice.subtotal.toLocaleString()}
                            </p>
                        </div>
                        {invoice.tax_amount > 0 && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Tax</p>
                                <p className="text-lg">
                                    {invoice.currency} {invoice.tax_amount.toLocaleString()}
                                </p>
                            </div>
                        )}
                        {invoice.discount_amount > 0 && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Discount</p>
                                <p className="text-lg">
                                    {invoice.currency} {invoice.discount_amount.toLocaleString()}
                                </p>
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <DollarSign className="h-4 w-4" />
                                Total Amount
                            </p>
                            <p className="text-lg font-semibold">
                                {invoice.currency} {invoice.total_amount.toLocaleString()}
                            </p>
                        </div>
                        {paidAmount > 0 && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Paid Amount</p>
                                <p className="text-lg text-green-600">
                                    {invoice.currency} {paidAmount.toLocaleString()}
                                </p>
                            </div>
                        )}
                        {remaining > 0 && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Remaining</p>
                                <p className="text-lg text-red-600">
                                    {invoice.currency} {remaining.toLocaleString()}
                                </p>
                            </div>
                        )}
                        {invoice.notes && (
                            <div className="md:col-span-2">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-lg">{invoice.notes}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

