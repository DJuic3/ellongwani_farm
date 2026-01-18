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

interface Shipment {
    id: number;
    type: string;
    purchase_order_id: number;
    sale_id: number;
    supplier_id: number;
    customer_id: number;
    vehicle_id: number;
    driver_id: number;
    tracking_number: string;
    carrier: string;
    origin_address: string;
    destination_address: string;
    scheduled_date: string;
    actual_departure_date: string;
    estimated_arrival_date: string;
    actual_arrival_date: string;
    status: string;
    shipping_cost: number;
    currency: string;
    notes: string;
}

interface Props {
    shipment: Shipment;
    vehicles: Vehicle[];
    drivers: Driver[];
    suppliers: Supplier[];
    customers: Customer[];
}

export default function Edit({ shipment, vehicles, drivers, suppliers, customers }: Props) {
    const formatDateForInput = (dateString: string | undefined): string => {
        if (!dateString) return '';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';
        return date.toISOString().split('T')[0];
    };

    const { data, setData, put, processing, errors } = useForm({
        type: shipment.type || 'incoming',
        purchase_order_id: shipment.purchase_order_id?.toString() || '',
        sale_id: shipment.sale_id?.toString() || '',
        supplier_id: shipment.supplier_id?.toString() || '',
        customer_id: shipment.customer_id?.toString() || '',
        vehicle_id: shipment.vehicle_id?.toString() || '',
        driver_id: shipment.driver_id?.toString() || '',
        tracking_number: shipment.tracking_number || '',
        carrier: shipment.carrier || '',
        origin_address: shipment.origin_address || '',
        destination_address: shipment.destination_address || '',
        scheduled_date: formatDateForInput(shipment.scheduled_date),
        actual_departure_date: formatDateForInput(shipment.actual_departure_date),
        estimated_arrival_date: formatDateForInput(shipment.estimated_arrival_date),
        actual_arrival_date: formatDateForInput(shipment.actual_arrival_date),
        status: shipment.status || 'pending',
        shipping_cost: shipment.shipping_cost?.toString() || '0',
        currency: shipment.currency || 'USD',
        notes: shipment.notes || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/shipments/${shipment.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={`/shipments/${shipment.id}`}>
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Edit Shipment
                    </h2>
                </div>
            }
        >
            <Head title="Edit Shipment" />

            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Edit Shipment Information</CardTitle>
                            <CardDescription>
                                Update the shipment details
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                    </div>

                                    {data.type === 'incoming' && (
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
                                    )}

                                    {data.type === 'outgoing' && (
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
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="carrier">Carrier</Label>
                                        <Input
                                            id="carrier"
                                            value={data.carrier}
                                            onChange={(e) => setData('carrier', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="origin_address">Origin Address</Label>
                                        <textarea
                                            id="origin_address"
                                            value={data.origin_address}
                                            onChange={(e) => setData('origin_address', e.target.value)}
                                            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="destination_address">Destination Address *</Label>
                                        <textarea
                                            id="destination_address"
                                            value={data.destination_address}
                                            onChange={(e) => setData('destination_address', e.target.value)}
                                            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                            required
                                        />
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
                                        <Label htmlFor="actual_departure_date">Actual Departure Date</Label>
                                        <Input
                                            id="actual_departure_date"
                                            type="date"
                                            value={data.actual_departure_date}
                                            onChange={(e) => setData('actual_departure_date', e.target.value)}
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
                                        <Label htmlFor="actual_arrival_date">Actual Arrival Date</Label>
                                        <Input
                                            id="actual_arrival_date"
                                            type="date"
                                            value={data.actual_arrival_date}
                                            onChange={(e) => setData('actual_arrival_date', e.target.value)}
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
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-4">
                                    <Link href={`/shipments/${shipment.id}`}>
                                        <Button type="button" variant="outline">
                                            Cancel
                                        </Button>
                                    </Link>
                                    <Button type="submit" disabled={processing}>
                                        {processing ? 'Updating...' : 'Update Shipment'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

