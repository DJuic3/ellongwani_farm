import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar, MapPin, Activity } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';

interface Animal {
    id: number;
    animal_id: string;
    name: string;
    type: string;
    breed: string;
    quantity: number;
    gender: string;
    status: string;
    location: string;
    date_of_birth: string;
    date_acquired: string;
    notes: string;
    health_records?: Array<any>;
    feeding_records?: Array<any>;
    production_records?: Array<any>;
    weight_records?: Array<any>;
}

interface Props {
    animal: Animal;
}

export default function Show({ animal }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/animals">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            {animal.name || animal.animal_id}
                        </h2>
                    </div>
                    <Link href={`/animals/${animal.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Animal: ${animal.animal_id}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    {/* Animal Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Animal Details</CardTitle>
                            <CardDescription>Basic information about the animal</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Animal ID</p>
                                    <p className="text-lg font-semibold">{animal.animal_id}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Name</p>
                                    <p className="text-lg">{animal.name || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Type</p>
                                    <p className="text-lg capitalize">{animal.type}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Breed</p>
                                    <p className="text-lg">{animal.breed || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Quantity</p>
                                    <p className="text-lg">{animal.quantity ?? 1}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Gender</p>
                                    <p className="text-lg capitalize">{animal.gender || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Status</p>
                                    <span className={`inline-block px-2 py-1 text-xs rounded ${
                                        animal.status === 'active' 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-gray-100 text-gray-800'
                                    }`}>
                                        {animal.status}
                                    </span>
                                </div>
                                {animal.date_of_birth && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Date of Birth
                                        </p>
                                        <p className="text-lg">{new Date(animal.date_of_birth).toLocaleDateString()}</p>
                                    </div>
                                )}
                                {animal.location && (
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <MapPin className="h-4 w-4" />
                                            Location
                                        </p>
                                        <p className="text-lg">{animal.location}</p>
                                    </div>
                                )}
                                {animal.notes && (
                                    <div className="md:col-span-2">
                                        <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                        <p className="text-lg">{animal.notes}</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Records */}
                    {animal.health_records && animal.health_records.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="h-5 w-5" />
                                    Recent Health Records
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Condition</TableHead>
                                            <TableHead>Treatment</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {animal.health_records.slice(0, 5).map((record: any) => (
                                            <TableRow key={record.id}>
                                                <TableCell>{new Date(record.record_date).toLocaleDateString()}</TableCell>
                                                <TableCell className="capitalize">{record.health_status}</TableCell>
                                                <TableCell>{record.condition || '-'}</TableCell>
                                                <TableCell>{record.treatment || '-'}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}

                    {animal.production_records && animal.production_records.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Production Records</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Quantity</TableHead>
                                            <TableHead>Unit</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {animal.production_records.slice(0, 5).map((record: any) => (
                                            <TableRow key={record.id}>
                                                <TableCell>{new Date(record.record_date).toLocaleDateString()}</TableCell>
                                                <TableCell className="capitalize">{record.production_type}</TableCell>
                                                <TableCell>{record.quantity}</TableCell>
                                                <TableCell>{record.unit}</TableCell>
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

