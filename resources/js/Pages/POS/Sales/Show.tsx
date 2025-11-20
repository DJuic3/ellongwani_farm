import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Label } from '@/Components/ui/label';
import { ArrowLeft, Receipt } from 'lucide-react';

interface Customer {
    id: number;
    name: string;
    email?: string;
    phone?: string;
}

interface User {
    id: number;
    name: string;
}

interface InventoryItem {
    id: number;
    name: string;
}

interface SaleItem {
    id: number;
    item_name: string;
    sku?: string;
    barcode?: string;
    inventory_item_id?: number;
    quantity: number;
    unit: string;
    price_level: string;
    unit_price: number | string;
    discount_amount: number | string;
    tax_amount: number | string;
    total_price: number | string;
    inventory_item?: InventoryItem;
}

interface SalePayment {
    id: number;
    payment_method: string;
    mobile_money_provider?: string;
    amount: number | string;
    change_amount: number | string;
    currency: string;
    transaction_reference?: string;
}

interface Sale {
    id: number;
    sale_number: string;
    customer?: Customer;
    cashier?: User;
    sale_date: string;
    sale_time: string;
    subtotal: number | string;
    tax_amount: number | string;
    discount_amount: number | string;
    total_amount: number | string;
    currency: string;
    status: string;
    notes?: string;
    fiscal_receipt_number?: string;
    items: SaleItem[];
    payments: SalePayment[];
}

interface Props {
    sale: Sale;
}

const formatAmount = (value: number | string | null | undefined): string => {
    if (value === null || value === undefined) {
        return '0.00';
    }

    const numeric = typeof value === 'number' ? value : parseFloat(value);
    if (Number.isNaN(numeric)) {
        return '0.00';
    }

    return numeric.toFixed(2);
};

const isPositive = (value: number | string | null | undefined): boolean => {
    if (value === null || value === undefined) {
        return false;
    }
    const numeric = typeof value === 'number' ? value : parseFloat(value);
    return !Number.isNaN(numeric) && numeric > 0;
};

export default function SalesShow({ sale }: Props) {
    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Sale Details
                    </h2>
                    <div className="flex items-center gap-2">
                        <Link href={`/sales/${sale.id}/reprint`}>
                            <Button variant="outline">
                                <Receipt className="h-4 w-4 mr-2" />
                                Reprint Receipt
                            </Button>
                        </Link>
                        <Link href="/sales">
                            <Button variant="outline">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Sales
                            </Button>
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Sale ${sale.sale_number}`} />
            <div className="py-6">
                <div className="space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Sale Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Sale Information</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm text-gray-500">Sale Number</Label>
                                    <p className="font-medium">{sale.sale_number}</p>
                                </div>
                                <div>
                                    <Label className="text-sm text-gray-500">Date & Time</Label>
                                    <p className="font-medium">
                                        {new Date(sale.sale_date).toLocaleDateString()} {new Date(sale.sale_time).toLocaleTimeString()}
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-sm text-gray-500">Customer</Label>
                                    <p className="font-medium">{sale.customer?.name || 'Walk-in Customer'}</p>
                                    {sale.customer?.email && (
                                        <p className="text-sm text-gray-500">{sale.customer.email}</p>
                                    )}
                                    {sale.customer?.phone && (
                                        <p className="text-sm text-gray-500">{sale.customer.phone}</p>
                                    )}
                                </div>
                                <div>
                                    <Label className="text-sm text-gray-500">Cashier</Label>
                                    <p className="font-medium">{sale.cashier?.name || 'N/A'}</p>
                                </div>
                                <div>
                                    <Label className="text-sm text-gray-500">Status</Label>
                                    <p>
                                        <span className={`px-2 py-1 rounded text-xs ${
                                            sale.status === 'completed' ? 'bg-green-100 text-green-800' :
                                            sale.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                            'bg-yellow-100 text-yellow-800'
                                        }`}>
                                            {sale.status}
                                        </span>
                                    </p>
                                </div>
                                {sale.fiscal_receipt_number && (
                                    <div>
                                        <Label className="text-sm text-gray-500">Fiscal Receipt Number</Label>
                                        <p className="font-medium">{sale.fiscal_receipt_number}</p>
                                    </div>
                                )}
                            </div>
                            {sale.notes && (
                                <div className="mt-4">
                                    <Label className="text-sm text-gray-500">Notes</Label>
                                    <p className="text-sm">{sale.notes}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Sale Items */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Items</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Item</TableHead>
                                        <TableHead>SKU</TableHead>
                                        <TableHead>Price Level</TableHead>
                                        <TableHead>Quantity</TableHead>
                                        <TableHead>Unit Price</TableHead>
                                        <TableHead>Discount</TableHead>
                                        <TableHead>Tax</TableHead>
                                        <TableHead>Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {sale.items.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium">
                                                {item.inventory_item ? (
                                                    <Link
                                                        href={`/inventory/${item.inventory_item.id}`}
                                                        className="text-primary hover:underline"
                                                    >
                                                        {item.item_name}
                                                    </Link>
                                                ) : (
                                                    item.item_name
                                                )}
                                            </TableCell>
                                            <TableCell>{item.sku || 'N/A'}</TableCell>
                                            <TableCell>
                                                <span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
                                                    {item.price_level}
                                                </span>
                                            </TableCell>
                                            <TableCell>{item.quantity} {item.unit}</TableCell>
                                            <TableCell>{sale.currency} {formatAmount(item.unit_price)}</TableCell>
                                            <TableCell>{sale.currency} {formatAmount(item.discount_amount)}</TableCell>
                                            <TableCell>{sale.currency} {formatAmount(item.tax_amount)}</TableCell>
                                            <TableCell className="font-bold">
                                                {sale.currency} {formatAmount(item.total_price)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    {/* Payments */}
                    {sale.payments && sale.payments.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Payments</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Payment Method</TableHead>
                                            <TableHead>Provider</TableHead>
                                            <TableHead>Amount</TableHead>
                                            <TableHead>Change</TableHead>
                                            <TableHead>Reference</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {sale.payments.map((payment) => (
                                            <TableRow key={payment.id}>
                                                <TableCell className="font-medium">
                                                    {payment.payment_method.replace('_', ' ').toUpperCase()}
                                                </TableCell>
                                                <TableCell>{payment.mobile_money_provider || 'N/A'}</TableCell>
                                                <TableCell>{payment.currency} {formatAmount(payment.amount)}</TableCell>
                                                <TableCell>{payment.currency} {formatAmount(payment.change_amount)}</TableCell>
                                                <TableCell>{payment.transaction_reference || 'N/A'}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}

                    {/* Totals */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Totals</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <span>Subtotal:</span>
                                    <span className="font-medium">{sale.currency} {formatAmount(sale.subtotal)}</span>
                                </div>
                                {isPositive(sale.discount_amount) && (
                                    <div className="flex justify-between text-green-600">
                                        <span>Discount:</span>
                                        <span className="font-medium">-{sale.currency} {formatAmount(sale.discount_amount)}</span>
                                    </div>
                                )}
                                {isPositive(sale.tax_amount) && (
                                    <div className="flex justify-between">
                                        <span>Tax:</span>
                                        <span className="font-medium">{sale.currency} {formatAmount(sale.tax_amount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-bold text-lg border-t pt-2">
                                    <span>Total:</span>
                                    <span>{sale.currency} {formatAmount(sale.total_amount)}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

