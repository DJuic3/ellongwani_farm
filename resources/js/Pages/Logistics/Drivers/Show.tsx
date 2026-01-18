import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, User, Calendar, Activity } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';

interface Driver {
    id: number;
    driver_number: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    license_number: string;
    license_type: string;
    license_expiry: string;
    date_of_birth: string;
    address: string;
    certifications: any[];
    status: string;
    notes: string;
    user: {
        id: number;
        name: string;
    };
    shipments: Array<any>;
    routes: Array<any>;
}

interface Props {
    driver: Driver;
}

export default function Show({ driver }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/drivers">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            {driver.first_name} {driver.last_name}
                        </h2>
                    </div>
                    <Link href={`/drivers/${driver.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Driver: ${driver.first_name} ${driver.last_name}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Driver Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Driver Number</p>
                                    <p className="text-lg font-semibold">{driver.driver_number}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Name</p>
                                    <p className="text-lg font-semibold">{driver.first_name} {driver.last_name}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Status</p>
                                    <span className={`px-2 py-1 text-xs rounded ${
                                        driver.status === 'active' 
                                            ? 'bg-green-100 text-green-800'
                                            : driver.status === 'suspended'
                                            ? 'bg-red-100 text-red-800'
                                            : 'bg-gray-100 text-gray-800'
                                    }`}>
                                        {driver.status}
                                    </span>
                                </div>
                                {driver.email && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Email</p>
                                        <p className="text-lg">{driver.email}</p>
                                    </div>
                                )}
                                {driver.phone && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Phone</p>
                                        <p className="text-lg">{driver.phone}</p>
                                    </div>
                                )}
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">License Number</p>
                                    <p className="text-lg">{driver.license_number}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">License Type</p>
                                    <p className="text-lg capitalize">{driver.license_type?.replace('_', ' ')}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        License Expiry
                                    </p>
                                    <p className="text-lg">{new Date(driver.license_expiry).toLocaleDateString()}</p>
                                </div>
                                {driver.date_of_birth && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Date of Birth</p>
                                        <p className="text-lg">{new Date(driver.date_of_birth).toLocaleDateString()}</p>
                                    </div>
                                )}
                                {driver.address && (
                                    <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground">Address</p>
                                        <p className="text-lg">{driver.address}</p>
                                    </div>
                                )}
                                {driver.certifications && driver.certifications.length > 0 && (
                                    <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground">Certifications</p>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {driver.certifications.map((cert: any, index: number) => (
                                                <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                                    {typeof cert === 'string' ? cert : cert.name || cert}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {driver.notes && (
                                    <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                        <p className="text-lg">{driver.notes}</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {driver.shipments && driver.shipments.length > 0 && (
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
                                        {driver.shipments.slice(0, 10).map((shipment: any) => (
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

                    {driver.routes && driver.routes.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Routes</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Route Number</TableHead>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Date</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {driver.routes.slice(0, 10).map((route: any) => (
                                            <TableRow key={route.id}>
                                                <TableCell>{route.route_number}</TableCell>
                                                <TableCell>{route.name}</TableCell>
                                                <TableCell className="capitalize">{route.status}</TableCell>
                                                <TableCell>
                                                    {route.scheduled_date 
                                                        ? new Date(route.scheduled_date).toLocaleDateString()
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

