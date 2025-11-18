import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';

interface Supplier {
    id: number;
    name: string;
}

interface Contract {
    id: number;
    title: string;
}

interface OrderItem {
    id: number;
    item_name: string;
    description?: string;
    sku?: string;
    quantity: number;
    unit: string;
    unit_price: number;
    total_price: number;
}

interface PurchaseOrder {
    id: number;
    order_number: string;
    order_date: string;
    expected_delivery_date?: string;
    actual_delivery_date?: string;
    status: string;
    priority: string;
    delivery_address?: string;
    notes?: string;
    subtotal: number;
    tax_amount: number;
    shipping_cost: number;
    total_amount: number;
    currency: string;
    payment_status: string;
    supplier: Supplier;
    contract?: Contract;
    items: OrderItem[];
}

interface Props {
    purchaseOrder: PurchaseOrder;
}

export default function Show({ purchaseOrder }: Props) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this purchase order?')) {
            router.delete(`/purchase-orders/${purchaseOrder.id}`);
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/purchase-orders">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            Purchase Order #{purchaseOrder.order_number}
                        </h2>
                    </div>
                    <div className="flex gap-2">
                        <Link href={`/purchase-orders/${purchaseOrder.id}/edit`}>
                            <Button>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                            </Button>
                        </Link>
                        <Button variant="destructive" onClick={handleDelete}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                        </Button>
                    </div>
                </div>
            }
        >
            <Head title={`Purchase Order: ${purchaseOrder.order_number}`} />

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Order Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Supplier</p>
                                <p className="text-lg font-semibold">{purchaseOrder.supplier?.name || '-'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Order Date</p>
                                <p className="text-lg">{new Date(purchaseOrder.order_date).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status</p>
                                <p className="text-lg capitalize">{purchaseOrder.status.replace('_', ' ')}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Priority</p>
                                <p className="text-lg capitalize">{purchaseOrder.priority}</p>
                            </div>
                            {purchaseOrder.expected_delivery_date && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Expected Delivery</p>
                                    <p className="text-lg">{new Date(purchaseOrder.expected_delivery_date).toLocaleDateString()}</p>
                                </div>
                            )}
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Total Amount</p>
                                <p className="text-lg font-semibold">
                                    {purchaseOrder.currency} {purchaseOrder.total_amount.toLocaleString()}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {purchaseOrder.items && purchaseOrder.items.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Order Items</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Item Name</TableHead>
                                        <TableHead>SKU</TableHead>
                                        <TableHead>Quantity</TableHead>
                                        <TableHead>Unit Price</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {purchaseOrder.items.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell>{item.item_name}</TableCell>
                                            <TableCell>{item.sku || '-'}</TableCell>
                                            <TableCell>{item.quantity} {item.unit}</TableCell>
                                            <TableCell>{purchaseOrder.currency} {item.unit_price.toLocaleString()}</TableCell>
                                            <TableCell className="text-right">
                                                {purchaseOrder.currency} {item.total_price.toLocaleString()}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <div className="mt-4 flex justify-end gap-4">
                                <div className="text-right">
                                    <p className="text-sm text-muted-foreground">Subtotal</p>
                                    <p className="text-lg">{purchaseOrder.currency} {purchaseOrder.subtotal.toLocaleString()}</p>
                                </div>
                                {purchaseOrder.tax_amount > 0 && (
                                    <div className="text-right">
                                        <p className="text-sm text-muted-foreground">Tax</p>
                                        <p className="text-lg">{purchaseOrder.currency} {purchaseOrder.tax_amount.toLocaleString()}</p>
                                    </div>
                                )}
                                {purchaseOrder.shipping_cost > 0 && (
                                    <div className="text-right">
                                        <p className="text-sm text-muted-foreground">Shipping</p>
                                        <p className="text-lg">{purchaseOrder.currency} {purchaseOrder.shipping_cost.toLocaleString()}</p>
                                    </div>
                                )}
                                <div className="text-right">
                                    <p className="text-sm font-medium text-muted-foreground">Total</p>
                                    <p className="text-xl font-semibold">
                                        {purchaseOrder.currency} {purchaseOrder.total_amount.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {purchaseOrder.notes && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Notes</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-base">{purchaseOrder.notes}</p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

