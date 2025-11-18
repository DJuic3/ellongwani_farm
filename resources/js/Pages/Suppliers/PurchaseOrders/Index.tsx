import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, ShoppingCart, Clock, CheckCircle, XCircle } from 'lucide-react';
import { PaginatedData } from '@/types';

interface Supplier {
    id: number;
    name: string;
}

interface PurchaseOrder {
    id: number;
    order_number: string;
    order_date: string;
    expected_delivery_date?: string;
    status: string;
    priority: string;
    total_amount: number;
    currency: string;
    payment_status: string;
    supplier: Supplier;
}

interface Stats {
    total_orders: number;
    pending_orders: number;
    completed_orders: number;
    cancelled_orders: number;
}

interface Props {
    purchaseOrders?: PaginatedData<PurchaseOrder>;
    stats?: Stats;
    noFarm?: boolean;
}

export default function Index({ purchaseOrders, stats, noFarm }: Props) {
    const orderData = purchaseOrders || { data: [], links: [], from: 0, to: 0, total: 0 };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this purchase order?')) {
            router.delete(`/purchase-orders/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Suppliers & Procurement</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Purchase Orders
                        </h2>
                    </div>
                    <Link href="/purchase-orders/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Purchase Order
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Purchase Orders" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view purchase orders.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid gap-4 md:grid-cols-4">
                            <Card className="border-0 bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-blue-100">Total Orders</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <ShoppingCart className="h-6 w-6" />
                                        {stats.total_orders || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-yellow-500 via-amber-500 to-orange-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-yellow-100">Pending</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <Clock className="h-6 w-6" />
                                        {stats.pending_orders || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-emerald-100">Completed</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <CheckCircle className="h-6 w-6" />
                                        {stats.completed_orders || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>

                            <Card className="border-0 bg-gradient-to-br from-red-500 via-red-600 to-rose-600 text-white shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardDescription className="text-red-100">Cancelled</CardDescription>
                                    <CardTitle className="text-3xl font-bold text-white flex items-center gap-2">
                                        <XCircle className="h-6 w-6" />
                                        {stats.cancelled_orders || 0}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>
                    )}

                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle>Purchase Orders</CardTitle>
                            <CardDescription>
                                Manage purchase orders from suppliers
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Order #</TableHead>
                                        <TableHead>Supplier</TableHead>
                                        <TableHead>Order Date</TableHead>
                                        <TableHead>Expected Delivery</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Priority</TableHead>
                                        <TableHead>Total Amount</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {orderData.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                                No purchase orders found. Create your first order to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        orderData.data.map((order) => (
                                            <TableRow key={order.id}>
                                                <TableCell className="font-medium">{order.order_number}</TableCell>
                                                <TableCell>{order.supplier?.name || '-'}</TableCell>
                                                <TableCell>{new Date(order.order_date).toLocaleDateString()}</TableCell>
                                                <TableCell>
                                                    {order.expected_delivery_date ? new Date(order.expected_delivery_date).toLocaleDateString() : '-'}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={
                                                        order.status === 'completed' || order.status === 'delivered'
                                                            ? 'default'
                                                            : order.status === 'pending' || order.status === 'approved'
                                                            ? 'secondary'
                                                            : order.status === 'cancelled'
                                                            ? 'destructive'
                                                            : 'outline'
                                                    }>
                                                        {order.status.replace('_', ' ')}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="capitalize">{order.priority}</TableCell>
                                                <TableCell>
                                                    {order.currency} {order.total_amount.toLocaleString()}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/purchase-orders/${order.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/purchase-orders/${order.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => handleDelete(order.id)}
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

                            {orderData.links && orderData.links.length > 3 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {orderData.from} to {orderData.to} of {orderData.total} records
                                    </div>
                                    <div className="flex gap-2">
                                        {orderData.links.map((link, index) => (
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
