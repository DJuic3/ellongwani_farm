import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { ArrowLeft, Edit, Calendar, MapPin, Wrench } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';

interface Equipment {
    id: number;
    name: string;
    equipment_type: string;
    brand: string;
    model: string;
    serial_number: string;
    purchase_date: string;
    purchase_price: number;
    currency: string;
    location: string;
    status: string;
    last_maintenance_date: string;
    next_maintenance_date: string;
    notes: string;
    maintenance_records?: Array<any>;
}

interface Props {
    equipment: Equipment;
}

export default function Show({ equipment }: Props) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/equipment">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800">
                            {equipment.name}
                        </h2>
                    </div>
                    <Link href={`/equipment/${equipment.id}/edit`}>
                        <Button>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={`Equipment: ${equipment.name}`} />

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Equipment Details</CardTitle>
                        <CardDescription>Information about the equipment</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Equipment Name</p>
                                <p className="text-lg font-semibold">{equipment.name}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Type</p>
                                <p className="text-lg capitalize">{equipment.equipment_type}</p>
                            </div>
                            {equipment.brand && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Brand</p>
                                    <p className="text-lg">{equipment.brand}</p>
                                </div>
                            )}
                            {equipment.model && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Model</p>
                                    <p className="text-lg">{equipment.model}</p>
                                </div>
                            )}
                            {equipment.serial_number && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Serial Number</p>
                                    <p className="text-lg">{equipment.serial_number}</p>
                                </div>
                            )}
                            {equipment.location && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <MapPin className="h-4 w-4" />
                                        Location
                                    </p>
                                    <p className="text-lg">{equipment.location}</p>
                                </div>
                            )}
                            {equipment.purchase_date && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        Purchase Date
                                    </p>
                                    <p className="text-lg">{new Date(equipment.purchase_date).toLocaleDateString()}</p>
                                </div>
                            )}
                            {equipment.purchase_price && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Purchase Price</p>
                                    <p className="text-lg">{equipment.currency} {equipment.purchase_price.toLocaleString()}</p>
                                </div>
                            )}
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status</p>
                                <span className={`inline-block px-2 py-1 text-xs rounded ${
                                    equipment.status === 'operational' 
                                        ? 'bg-green-100 text-green-800'
                                        : equipment.status === 'maintenance'
                                        ? 'bg-yellow-100 text-yellow-800'
                                        : equipment.status === 'repair'
                                        ? 'bg-red-100 text-red-800'
                                        : 'bg-gray-100 text-gray-800'
                                }`}>
                                    {equipment.status}
                                </span>
                            </div>
                            {equipment.last_maintenance_date && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        <Wrench className="h-4 w-4" />
                                        Last Maintenance
                                    </p>
                                    <p className="text-lg">{new Date(equipment.last_maintenance_date).toLocaleDateString()}</p>
                                </div>
                            )}
                            {equipment.next_maintenance_date && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Next Maintenance</p>
                                    <p className="text-lg">{new Date(equipment.next_maintenance_date).toLocaleDateString()}</p>
                                </div>
                            )}
                            {equipment.notes && (
                                <div className="md:col-span-2">
                                    <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                    <p className="text-lg">{equipment.notes}</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {equipment.maintenance_records && equipment.maintenance_records.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Maintenance Records</CardTitle>
                            <CardDescription>Recent maintenance history</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Cost</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {equipment.maintenance_records.map((record: any) => (
                                        <TableRow key={record.id}>
                                            <TableCell>{new Date(record.maintenance_date).toLocaleDateString()}</TableCell>
                                            <TableCell className="capitalize">{record.maintenance_type}</TableCell>
                                            <TableCell>{record.description}</TableCell>
                                            <TableCell>
                                                {record.cost ? `${record.currency} ${record.cost.toLocaleString()}` : '-'}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

