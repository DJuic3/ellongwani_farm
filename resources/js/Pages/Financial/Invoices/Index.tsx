import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, FileText, DollarSign, CheckCircle, AlertCircle } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Invoice {
    id: number;
    invoice_number: string;
    invoice_date: string;
    due_date: string;
    type: string;
    total_amount: number;
    currency: string;
    status: string;
    customer: { name: string } | null;
    supplier: { name: string } | null;
}

interface Stats {
    total_invoices: number;
    total_amount: number;
    paid_invoices: number;
    unpaid_invoices: number;
    by_status: Record<string, number>;
}

interface Props {
    invoices: PaginatedData<Invoice>;
    stats?: Stats;
    noFarm?: boolean;
}

export default function Index({ invoices, stats, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this invoice?')) {
            router.delete(`/invoices/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Financial</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Invoices
                        </h2>
                    </div>
                    <Link href="/invoices/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Invoice
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Invoices" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view invoices.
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
                                    <CardDescription className="text-blue-100">Total Invoices</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <FileText className="h-6 w-6" />
                                        {stats.total_invoices || 0}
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
                                    <CardDescription className="text-green-100">Paid</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <CheckCircle className="h-6 w-6" />
                                        {stats.paid_invoices || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-amber-100">Unpaid</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <AlertCircle className="h-6 w-6" />
                                        {stats.unpaid_invoices || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Invoice Management</CardTitle>
                            <CardDescription>
                                Track sales and purchase invoices
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Invoice #</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Customer/Supplier</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {invoices.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                No invoices found. Create your first invoice to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        invoices.data.map((invoice) => (
                                            <TableRow key={invoice.id}>
                                                <TableCell className="font-medium">{invoice.invoice_number}</TableCell>
                                                <TableCell>{new Date(invoice.invoice_date).toLocaleDateString()}</TableCell>
                                                <TableCell className="capitalize">{invoice.type}</TableCell>
                                                <TableCell>
                                                    {invoice.customer?.name || invoice.supplier?.name || '-'}
                                                </TableCell>
                                                <TableCell>
                                                    {invoice.currency} {invoice.total_amount.toLocaleString()}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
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
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/invoices/${invoice.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/invoices/${invoice.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleDelete(invoice.id)}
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

                            {invoices.links && invoices.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {invoices.from} to {invoices.to} of {invoices.total} invoices
                                    </div>
                                    <div className="flex gap-2">
                                        {invoices.links.map((link, index) => (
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
