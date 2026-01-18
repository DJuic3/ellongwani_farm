import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Route, Calendar, MapPin, Activity } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';

interface Route {
    id: number;
    route_number: string;
    name: string;
    origin_address: string;
    destination_address: string;
    waypoints: any[];
    distance_km: number;
    estimated_time_minutes: number;
    estimated_fuel_cost: number;
    status: string;
    scheduled_date: string;
    actual_date: string;
    notes: string;
    vehicle: {
        id: number;
        name: string;
    };
    driver: {
        id: number;
        first_name: string;
        last_name: string;
    };
    shipments: Array<any>;
}

interface Props {
    route: Route;
}

export default function Show({ route }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/routes">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            {route.name}
                        </h2>
                    </div>
                    <Link href={`/routes/${route.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Route: ${route.name}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Route className="h-5 w-5" />
                                Route Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Route Number</p>
                                    <p className="text-lg font-semibold">{route.route_number}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Name</p>
                                    <p className="text-lg font-semibold">{route.name}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Status</p>
                                    <span className={`px-2 py-1 text-xs rounded ${
                                        route.status === 'completed' 
                                            ? 'bg-green-100 text-green-800'
                                            : route.status === 'active'
                                            ? 'bg-blue-100 text-blue-800'
                                            : 'bg-gray-100 text-gray-800'
                                    }`}>
                                        {route.status}
                                    </span>
                                </div>
                                {route.vehicle && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Vehicle</p>
                                        <p className="text-lg">{route.vehicle.name}</p>
                                    </div>
                                )}
                                {route.driver && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Driver</p>
                                        <p className="text-lg">{route.driver.first_name} {route.driver.last_name}</p>
                                    </div>
                                )}
                                {route.distance_km && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Distance</p>
                                        <p className="text-lg">{route.distance_km} km</p>
                                    </div>
                                )}
                                {route.estimated_time_minutes && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Estimated Time</p>
                                        <p className="text-lg">{route.estimated_time_minutes} minutes</p>
                                    </div>
                                )}
                                {route.estimated_fuel_cost && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Estimated Fuel Cost</p>
                                        <p className="text-lg">${route.estimated_fuel_cost.toFixed(2)}</p>
                                    </div>
                                )}
                                {route.scheduled_date && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Scheduled Date
                                        </p>
                                        <p className="text-lg">{new Date(route.scheduled_date).toLocaleDateString()}</p>
                                    </div>
                                )}
                                {route.actual_date && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Actual Date</p>
                                        <p className="text-lg">{new Date(route.actual_date).toLocaleDateString()}</p>
                                    </div>
                                )}
                                <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <MapPin className="h-4 w-4" />
                                        Origin
                                    </p>
                                    <p className="text-lg">{route.origin_address}</p>
                                </div>
                                <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <MapPin className="h-4 w-4" />
                                        Destination
                                    </p>
                                    <p className="text-lg">{route.destination_address}</p>
                                </div>
                                {route.notes && (
                                    <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                        <p className="text-lg">{route.notes}</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {route.shipments && route.shipments.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="h-5 w-5" />
                                    Shipments on This Route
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
                                        {route.shipments.map((shipment: any) => (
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
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

