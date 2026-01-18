import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft } from 'lucide-react';

interface Vehicle {
    id: number;
    name: string;
    vehicle_number: string;
}

interface Driver {
    id: number;
    first_name: string;
    last_name: string;
    driver_number: string;
}

interface Supplier {
    id: number;
    name: string;
}

interface Customer {
    id: number;
    name: string;
}

interface PurchaseOrder {
    id: number;
    order_number: string;
}

interface Sale {
    id: number;
    sale_number: string;
}

interface Props {
    vehicles: Vehicle[];
    drivers: Driver[];
    suppliers: Supplier[];
    customers: Customer[];
    purchaseOrders: PurchaseOrder[];
    sales: Sale[];
}

export default function Create({ vehicles, drivers, suppliers, customers, purchaseOrders, sales }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        type: 'incoming',
        purchase_order_id: '',
        sale_id: '',
        supplier_id: '',
        customer_id: '',
        vehicle_id: '',
        driver_id: '',
        tracking_number: '',
        carrier: '',
        origin_address: '',
        destination_address: '',
        scheduled_date: '',
        estimated_arrival_date: '',
        status: 'pending',
        shipping_cost: '0',
        currency: 'USD',
        notes: '',
        items: [] as any[],
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/shipments');
    };

    const addItem = () => {
        setData('items', [
            ...data.items,
            { item_name: '', quantity: '', unit: 'piece' }
        ]);
    };

    const removeItem = (index: number) => {
        const newItems = data.items.filter((_, i) => i !== index);
        setData('items', newItems);
    };

    const updateItem = (index: number, field: string, value: string) => {
        const newItems = [...data.items];
        newItems[index] = { ...newItems[index], [field]: value };
        setData('items', newItems);
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center gap-4">
                    <Link href="/shipments">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Logistics</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Add New Shipment
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Add Shipment" />

            <div className="px-4 py-6 sm:px-6 lg:px-8">
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Shipment Information</CardTitle>
                        <CardDescription>
                            Enter the details for the new shipment
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="type">Shipment Type *</Label>
                                    <Select
                                        value={data.type}
                                        onValueChange={(value) => setData('type', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="incoming">Incoming</SelectItem>
                                            <SelectItem value="outgoing">Outgoing</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.type && (
                                        <p className="text-sm text-red-600">{errors.type}</p>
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
                                            <SelectItem value="pending">Pending</SelectItem>
                                            <SelectItem value="preparing">Preparing</SelectItem>
                                            <SelectItem value="in_transit">In Transit</SelectItem>
                                            <SelectItem value="delivered">Delivered</SelectItem>
                                            <SelectItem value="delayed">Delayed</SelectItem>
                                            <SelectItem value="cancelled">Cancelled</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.status && (
                                        <p className="text-sm text-red-600">{errors.status}</p>
                                    )}
                                </div>

                                {data.type === 'incoming' && (
                                    <>
                                        <div className="space-y-2">
                                            <Label htmlFor="purchase_order_id">Purchase Order</Label>
                                            <Select
                                                value={data.purchase_order_id}
                                                onValueChange={(value) => setData('purchase_order_id', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select purchase order" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {purchaseOrders.map((po) => (
                                                        <SelectItem key={po.id} value={po.id.toString()}>
                                                            {po.order_number}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="supplier_id">Supplier</Label>
                                            <Select
                                                value={data.supplier_id}
                                                onValueChange={(value) => setData('supplier_id', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select supplier" />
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
                                    </>
                                )}

                                {data.type === 'outgoing' && (
                                    <>
                                        <div className="space-y-2">
                                            <Label htmlFor="sale_id">Sale Order</Label>
                                            <Select
                                                value={data.sale_id}
                                                onValueChange={(value) => setData('sale_id', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select sale" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {sales.map((sale) => (
                                                        <SelectItem key={sale.id} value={sale.id.toString()}>
                                                            {sale.sale_number}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="customer_id">Customer</Label>
                                            <Select
                                                value={data.customer_id}
                                                onValueChange={(value) => setData('customer_id', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select customer" />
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
                                    </>
                                )}

                                <div className="space-y-2">
                                    <Label htmlFor="vehicle_id">Vehicle</Label>
                                    <Select
                                        value={data.vehicle_id}
                                        onValueChange={(value) => setData('vehicle_id', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select vehicle" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {vehicles.map((vehicle) => (
                                                <SelectItem key={vehicle.id} value={vehicle.id.toString()}>
                                                    {vehicle.vehicle_number} - {vehicle.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="driver_id">Driver</Label>
                                    <Select
                                        value={data.driver_id}
                                        onValueChange={(value) => setData('driver_id', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select driver" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {drivers.map((driver) => (
                                                <SelectItem key={driver.id} value={driver.id.toString()}>
                                                    {driver.driver_number} - {driver.first_name} {driver.last_name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="tracking_number">Tracking Number</Label>
                                    <Input
                                        id="tracking_number"
                                        value={data.tracking_number}
                                        onChange={(e) => setData('tracking_number', e.target.value)}
                                        placeholder="Tracking number"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="carrier">Carrier</Label>
                                    <Input
                                        id="carrier"
                                        value={data.carrier}
                                        onChange={(e) => setData('carrier', e.target.value)}
                                        placeholder="Shipping company"
                                    />
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="origin_address">Origin Address</Label>
                                    <textarea
                                        id="origin_address"
                                        value={data.origin_address}
                                        onChange={(e) => setData('origin_address', e.target.value)}
                                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="Origin address"
                                    />
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="destination_address">Destination Address *</Label>
                                    <textarea
                                        id="destination_address"
                                        value={data.destination_address}
                                        onChange={(e) => setData('destination_address', e.target.value)}
                                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="Destination address"
                                        required
                                    />
                                    {errors.destination_address && (
                                        <p className="text-sm text-red-600">{errors.destination_address}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="scheduled_date">Scheduled Date</Label>
                                    <Input
                                        id="scheduled_date"
                                        type="date"
                                        value={data.scheduled_date}
                                        onChange={(e) => setData('scheduled_date', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="estimated_arrival_date">Estimated Arrival</Label>
                                    <Input
                                        id="estimated_arrival_date"
                                        type="date"
                                        value={data.estimated_arrival_date}
                                        onChange={(e) => setData('estimated_arrival_date', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="shipping_cost">Shipping Cost</Label>
                                    <Input
                                        id="shipping_cost"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={data.shipping_cost}
                                        onChange={(e) => setData('shipping_cost', e.target.value)}
                                        placeholder="0.00"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="currency">Currency *</Label>
                                    <Select
                                        value={data.currency}
                                        onValueChange={(value) => setData('currency', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="USD">USD</SelectItem>
                                            <SelectItem value="ZWL">ZWL</SelectItem>
                                            <SelectItem value="ZAR">ZAR</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="notes">Notes</Label>
                                    <textarea
                                        id="notes"
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="Additional notes..."
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-4">
                                <Link href="/shipments">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                </Link>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Creating...' : 'Create Shipment'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

