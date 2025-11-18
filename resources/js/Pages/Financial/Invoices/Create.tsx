import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface Customer {
    id: number;
    name: string;
}

interface Supplier {
    id: number;
    name: string;
}

interface Props {
    customers: Customer[];
    suppliers: Supplier[];
}

export default function Create({ customers, suppliers }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        customer_id: '',
        supplier_id: '',
        type: 'sales',
        invoice_date: new Date().toISOString().split('T')[0],
        due_date: '',
        subtotal: '',
        tax_amount: '',
        discount_amount: '',
        total_amount: '',
        currency: 'USD',
        status: 'draft',
        notes: '',
    });

    const calculateTotal = () => {
        const subtotal = parseFloat(data.subtotal) || 0;
        const tax = parseFloat(data.tax_amount) || 0;
        const discount = parseFloat(data.discount_amount) || 0;
        const total = subtotal + tax - discount;
        setData('total_amount', total > 0 ? total.toString() : '');
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/invoices');
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/invoices">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Financial</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add Invoice
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Invoice" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                <CardHeader>
                    <CardTitle>Invoice Information</CardTitle>
                    <CardDescription>
                        Create a new sales or purchase invoice
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="type">Invoice Type *</Label>
                                <Select
                                    value={data.type}
                                    onValueChange={(value) => {
                                        setData('type', value);
                                        setData('customer_id', '');
                                        setData('supplier_id', '');
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="sales">Sales</SelectItem>
                                        <SelectItem value="purchase">Purchase</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.type && (
                                    <p className="text-sm text-red-600">{errors.type}</p>
                                )}
                            </div>

                            {data.type === 'sales' ? (
                                <div className="space-y-2">
                                    <Label htmlFor="customer_id">Customer (Optional)</Label>
                                <Select
                                    value={data.customer_id || undefined}
                                    onValueChange={(value) => setData('customer_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select customer (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {customers.map((customer) => (
                                            <SelectItem key={customer.id} value={customer.id.toString()}>
                                                {customer.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <Label htmlFor="supplier_id">Supplier (Optional)</Label>
                                <Select
                                    value={data.supplier_id || undefined}
                                    onValueChange={(value) => setData('supplier_id', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select supplier (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {suppliers.map((supplier) => (
                                            <SelectItem key={supplier.id} value={supplier.id.toString()}>
                                                {supplier.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="invoice_date">Invoice Date *</Label>
                                <Input
                                    id="invoice_date"
                                    type="date"
                                    value={data.invoice_date}
                                    onChange={(e) => setData('invoice_date', e.target.value)}
                                    required
                                />
                                {errors.invoice_date && (
                                    <p className="text-sm text-red-600">{errors.invoice_date}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="due_date">Due Date</Label>
                                <Input
                                    id="due_date"
                                    type="date"
                                    value={data.due_date}
                                    onChange={(e) => setData('due_date', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="subtotal">Subtotal *</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="subtotal"
                                        type="number"
                                        step="0.01"
                                        value={data.subtotal}
                                        onChange={(e) => {
                                            setData('subtotal', e.target.value);
                                            calculateTotal();
                                        }}
                                        placeholder="0.00"
                                        required
                                        className="flex-1"
                                    />
                                    <Select
                                        value={data.currency}
                                        onValueChange={(value) => setData('currency', value)}
                                    >
                                        <SelectTrigger className="w-24">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="USD">USD</SelectItem>
                                            <SelectItem value="ZAR">ZAR</SelectItem>
                                            <SelectItem value="ZIG">ZIG</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                {errors.subtotal && (
                                    <p className="text-sm text-red-600">{errors.subtotal}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="tax_amount">Tax Amount</Label>
                                <Input
                                    id="tax_amount"
                                    type="number"
                                    step="0.01"
                                    value={data.tax_amount}
                                    onChange={(e) => {
                                        setData('tax_amount', e.target.value);
                                        calculateTotal();
                                    }}
                                    placeholder="0.00"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="discount_amount">Discount Amount</Label>
                                <Input
                                    id="discount_amount"
                                    type="number"
                                    step="0.01"
                                    value={data.discount_amount}
                                    onChange={(e) => {
                                        setData('discount_amount', e.target.value);
                                        calculateTotal();
                                    }}
                                    placeholder="0.00"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="total_amount">Total Amount *</Label>
                                <Input
                                    id="total_amount"
                                    type="number"
                                    step="0.01"
                                    value={data.total_amount}
                                    onChange={(e) => setData('total_amount', e.target.value)}
                                    placeholder="0.00"
                                    required
                                    readOnly
                                    className="bg-muted"
                                />
                                {errors.total_amount && (
                                    <p className="text-sm text-red-600">{errors.total_amount}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="status">Status *</Label>
                                <Select
                                    value={data.status}
                                    onValueChange={(value) => setData('status', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="sent">Sent</SelectItem>
                                        <SelectItem value="paid">Paid</SelectItem>
                                        <SelectItem value="partial">Partial</SelectItem>
                                        <SelectItem value="overdue">Overdue</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="notes">Notes</Label>
                                <textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="Additional notes..."
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Link href="/invoices">
                                <Button type="button" variant="outline">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Creating...' : 'Create Invoice'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

