import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Truck, Calendar, Activity } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';

interface Vehicle {
    id: number;
    vehicle_number: string;
    name: string;
    type: string;
    make: string;
    model: string;
    year: number;
    vin: string;
    license_plate: string;
    registration_expiry: string;
    insurance_policy_number: string;
    insurance_expiry: string;
    fuel_type: string;
    fuel_capacity: number;
    load_capacity: number;
    load_capacity_unit: string;
    odometer_reading: number;
    status: string;
    notes: string;
    shipments?: Array<any>;
    routes?: Array<any>;
    fuel_records?: Array<any>;
    maintenance_records?: Array<any>;
}

interface Props {
    vehicle: Vehicle;
}

export default function Show({ vehicle }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/vehicles">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            {vehicle.name}
                        </h2>
                    </div>
                    <Link href={`/vehicles/${vehicle.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Vehicle: ${vehicle.name}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    {/* Vehicle Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Truck className="h-5 w-5" />
                                Vehicle Details
                            </CardTitle>
                            <CardDescription>Basic information about the vehicle</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Vehicle Number</p>
                                    <p className="text-lg font-semibold">{vehicle.vehicle_number}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Name</p>
                                    <p className="text-lg font-semibold">{vehicle.name}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Type</p>
                                    <p className="text-lg capitalize">{vehicle.type}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Status</p>
                                    <span className={`inline-block px-2 py-1 text-xs rounded ${
                                        vehicle.status === 'active' 
                                            ? 'bg-green-100 text-green-800'
                                            : vehicle.status === 'maintenance'
                                            ? 'bg-amber-100 text-amber-800'
                                            : 'bg-gray-100 text-gray-800'
                                    }`}>
                                        {vehicle.status}
                                    </span>
                                </div>
                                {vehicle.make && vehicle.model && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Make/Model</p>
                                        <p className="text-lg">{vehicle.make} {vehicle.model}</p>
                                    </div>
                                )}
                                {vehicle.year && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Year</p>
                                        <p className="text-lg">{vehicle.year}</p>
                                    </div>
                                )}
                                {vehicle.vin && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">VIN</p>
                                        <p className="text-lg">{vehicle.vin}</p>
                                    </div>
                                )}
                                {vehicle.license_plate && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">License Plate</p>
                                        <p className="text-lg">{vehicle.license_plate}</p>
                                    </div>
                                )}
                                {vehicle.registration_expiry && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Registration Expiry
                                        </p>
                                        <p className="text-lg">{new Date(vehicle.registration_expiry).toLocaleDateString()}</p>
                                    </div>
                                )}
                                {vehicle.insurance_policy_number && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Insurance Policy</p>
                                        <p className="text-lg">{vehicle.insurance_policy_number}</p>
                                    </div>
                                )}
                                {vehicle.insurance_expiry && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Insurance Expiry</p>
                                        <p className="text-lg">{new Date(vehicle.insurance_expiry).toLocaleDateString()}</p>
                                    </div>
                                )}
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Fuel Type</p>
                                    <p className="text-lg capitalize">{vehicle.fuel_type}</p>
                                </div>
                                {vehicle.fuel_capacity && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Fuel Capacity</p>
                                        <p className="text-lg">{vehicle.fuel_capacity} liters</p>
                                    </div>
                                )}
                                {vehicle.load_capacity && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Load Capacity</p>
                                        <p className="text-lg">{vehicle.load_capacity} {vehicle.load_capacity_unit}</p>
                                    </div>
                                )}
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Odometer Reading</p>
                                    <p className="text-lg">{vehicle.odometer_reading?.toLocaleString() || 0} km</p>
                                </div>
                                {vehicle.notes && (
                                    <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                        <p className="text-lg">{vehicle.notes}</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Shipments */}
                    {vehicle.shipments && vehicle.shipments.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="h-5 w-5" />
                                    Recent Shipments
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Shipment Number</TableHead>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Date</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {vehicle.shipments.slice(0, 5).map((shipment: any) => (
                                            <TableRow key={shipment.id}>
                                                <TableCell>{shipment.shipment_number}</TableCell>
                                                <TableCell className="capitalize">{shipment.type}</TableCell>
                                                <TableCell className="capitalize">{shipment.status}</TableCell>
                                                <TableCell>
                                                    {shipment.scheduled_date 
                                                        ? new Date(shipment.scheduled_date).toLocaleDateString()
                                                        : '-'}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}

                    {/* Recent Fuel Records */}
                    {vehicle.fuel_records && vehicle.fuel_records.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Fuel Records</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Quantity</TableHead>
                                            <TableHead>Cost</TableHead>
                                            <TableHead>Odometer</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {vehicle.fuel_records.slice(0, 5).map((record: any) => (
                                            <TableRow key={record.id}>
                                                <TableCell>
                                                    {new Date(record.refuel_date).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>{record.quantity} {record.unit}</TableCell>
                                                <TableCell>{record.total_cost} {record.currency}</TableCell>
                                                <TableCell>{record.odometer_reading?.toLocaleString() || 0} km</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}

                    {/* Recent Maintenance */}
                    {vehicle.maintenance_records && vehicle.maintenance_records.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Maintenance</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Title</TableHead>
                                            <TableHead>Cost</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {vehicle.maintenance_records.slice(0, 5).map((record: any) => (
                                            <TableRow key={record.id}>
                                                <TableCell>
                                                    {record.completed_date 
                                                        ? new Date(record.completed_date).toLocaleDateString()
                                                        : record.scheduled_date 
                                                        ? new Date(record.scheduled_date).toLocaleDateString()
                                                        : '-'}
                                                </TableCell>
                                                <TableCell className="capitalize">{record.type}</TableCell>
                                                <TableCell>{record.title}</TableCell>
                                                <TableCell>{record.cost} {record.currency}</TableCell>
                                                <TableCell className="capitalize">{record.status}</TableCell>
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

