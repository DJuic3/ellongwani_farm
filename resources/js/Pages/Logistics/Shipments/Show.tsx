import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Package, Calendar, MapPin, Activity } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';

interface Shipment {
    id: number;
    shipment_number: string;
    type: string;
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
    purchase_order: {
        id: number;
        order_number: string;
    };
    sale: {
        id: number;
        sale_number: string;
    };
    supplier: {
        id: number;
        name: string;
    };
    customer: {
        id: number;
        name: string;
    };
    vehicle: {
        id: number;
        name: string;
    };
    driver: {
        id: number;
        first_name: string;
        last_name: string;
    };
    items: Array<{
        id: number;
        item_name: string;
        quantity: number;
        unit: string;
        condition: string;
    }>;
    tracking: Array<{
        id: number;
        status: string;
        location: string;
        status_updated_at: string;
        notes: string;
    }>;
}

interface Props {
    shipment: Shipment;
}

export default function Show({ shipment }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/shipments">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            {shipment.shipment_number}
                        </h2>
                    </div>
                    <Link href={`/shipments/${shipment.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Shipment: ${shipment.shipment_number}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    {/* Shipment Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Package className="h-5 w-5" />
                                Shipment Details
                            </CardTitle>
                            <CardDescription>Basic information about the shipment</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Shipment Number</p>
                                    <p className="text-lg font-semibold">{shipment.shipment_number}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Type</p>
                                    <span className={`inline-block px-2 py-1 text-xs rounded ${
                                        shipment.type === 'incoming' 
                                            ? 'bg-blue-100 text-blue-800'
                                            : 'bg-green-100 text-green-800'
                                    }`}>
                                        {shipment.type}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Status</p>
                                    <span className={`inline-block px-2 py-1 text-xs rounded ${
                                        shipment.status === 'delivered' 
                                            ? 'bg-green-100 text-green-800'
                                            : shipment.status === 'in_transit'
                                            ? 'bg-blue-100 text-blue-800'
                                            : shipment.status === 'delayed'
                                            ? 'bg-red-100 text-red-800'
                                            : 'bg-gray-100 text-gray-800'
                                    }`}>
                                        {shipment.status}
                                    </span>
                                </div>
                                {shipment.tracking_number && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Tracking Number</p>
                                        <p className="text-lg">{shipment.tracking_number}</p>
                                    </div>
                                )}
                                {shipment.carrier && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Carrier</p>
                                        <p className="text-lg">{shipment.carrier}</p>
                                    </div>
                                )}
                                {shipment.vehicle && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Vehicle</p>
                                        <p className="text-lg">{shipment.vehicle.name}</p>
                                    </div>
                                )}
                                {shipment.driver && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Driver</p>
                                        <p className="text-lg">{shipment.driver.first_name} {shipment.driver.last_name}</p>
                                    </div>
                                )}
                                {shipment.supplier && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Supplier</p>
                                        <p className="text-lg">{shipment.supplier.name}</p>
                                    </div>
                                )}
                                {shipment.customer && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Customer</p>
                                        <p className="text-lg">{shipment.customer.name}</p>
                                    </div>
                                )}
                                {shipment.scheduled_date && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Scheduled Date
                                        </p>
                                        <p className="text-lg">{new Date(shipment.scheduled_date).toLocaleDateString()}</p>
                                    </div>
                                )}
                                {shipment.estimated_arrival_date && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Estimated Arrival</p>
                                        <p className="text-lg">{new Date(shipment.estimated_arrival_date).toLocaleDateString()}</p>
                                    </div>
                                )}
                                {shipment.origin_address && (
                                    <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <MapPin className="h-4 w-4" />
                                            Origin Address
                                        </p>
                                        <p className="text-lg">{shipment.origin_address}</p>
                                    </div>
                                )}
                                <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <MapPin className="h-4 w-4" />
                                        Destination Address
                                    </p>
                                    <p className="text-lg">{shipment.destination_address}</p>
                                </div>
                                {shipment.shipping_cost > 0 && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Shipping Cost</p>
                                        <p className="text-lg">{shipment.shipping_cost} {shipment.currency}</p>
                                    </div>
                                )}
                                {shipment.notes && (
                                    <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                        <p className="text-lg">{shipment.notes}</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Shipment Items */}
                    {shipment.items && shipment.items.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Shipment Items</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Item Name</TableHead>
                                            <TableHead>Quantity</TableHead>
                                            <TableHead>Unit</TableHead>
                                            <TableHead>Condition</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {shipment.items.map((item: any) => (
                                            <TableRow key={item.id}>
                                                <TableCell>{item.item_name}</TableCell>
                                                <TableCell>{item.quantity}</TableCell>
                                                <TableCell>{item.unit}</TableCell>
                                                <TableCell className="capitalize">{item.condition}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}

                    {/* Tracking History */}
                    {shipment.tracking && shipment.tracking.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="h-5 w-5" />
                                    Tracking History
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Location</TableHead>
                                            <TableHead>Date/Time</TableHead>
                                            <TableHead>Notes</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {shipment.tracking.map((track: any) => (
                                            <TableRow key={track.id}>
                                                <TableCell className="capitalize">{track.status}</TableCell>
                                                <TableCell>{track.location || '-'}</TableCell>
                                                <TableCell>
                                                    {new Date(track.status_updated_at).toLocaleString()}
                                                </TableCell>
                                                <TableCell>{track.notes || '-'}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

