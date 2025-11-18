import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Payment {
    id: number;
    payment_date: string;
    amount: number;
    currency: string;
    payment_method: string;
    status: string;
    invoice: { invoice_number: string } | null;
    financialAccount: { account_name: string } | null;
}

interface Props {
    payments: PaginatedData<Payment>;
    noFarm?: boolean;
}

export default function Index({ payments, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this payment?')) {
            router.delete(`/payments/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Payments
                    </h2>
                    <Link href="/payments/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Payment
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Payments" />

            <Head title="Payments" />

            {noFarm ? (
                <div className="px-4 py-12 sm:px-6 lg:px-8">
                    <Card className="max-w-3xl">
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view payments.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Payments</CardTitle>
                        <CardDescription>
                            Track payment processing and history
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Method</TableHead>
                                    <TableHead>Invoice</TableHead>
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
                                    payments.data.map((payment) => (
                                        <TableRow key={payment.id}>
                                            <TableCell>{new Date(payment.payment_date).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                {payment.currency} {payment.amount.toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm capitalize">
                                                    {payment.payment_method.replace('_', ' ')}
                                                </span>
                                            </TableCell>
                                            <TableCell>{payment.invoice?.invoice_number || '-'}</TableCell>
                                            <TableCell>{payment.financialAccount?.account_name || '-'}</TableCell>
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
                                    ))
                                )}
                            </TableBody>
                        </Table>

                        {payments.links && payments.links.length > 3 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Showing {payments.from} to {payments.to} of {payments.total} records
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

