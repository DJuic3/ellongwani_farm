import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Plus, Eye, Edit, Trash2, Wrench, Calendar } from 'lucide-react';
import { PaginatedData } from '@/types';

interface VehicleMaintenance {
    id: number;
    maintenance_number: string;
    title: string;
    type: string;
    scheduled_date: string;
    completed_date: string;
    status: string;
    cost: number;
    currency: string;
    vehicle: {
        id: number;
        name: string;
        vehicle_number: string;
    };
}

interface Props {
    maintenanceRecords: PaginatedData<VehicleMaintenance>;
    noFarm?: boolean;
}

export default function Index({ maintenanceRecords, noFarm }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this maintenance record?')) {
            router.delete(`/vehicle-maintenance/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            fullWidth
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500">Logistics</p>
                        <h2 className="text-xl font-semibold leading-tight text-gray-900">
                            Vehicle Maintenance
                        </h2>
                    </div>
                    <Link href="/vehicle-maintenance/create">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Maintenance Record
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title="Vehicle Maintenance" />

            {noFarm ? (
                <div className="px-4 py-6 sm:px-6 lg:px-8">
                    <Card>
                        <CardContent className="py-12 text-center">
                            <p className="text-muted-foreground">
                                Please select a farm to view maintenance records.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Wrench className="h-5 w-5" />
                                Vehicle Maintenance Records
                            </CardTitle>
                            <CardDescription>
                                Track vehicle maintenance and service history
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Maintenance Number</TableHead>
                                        <TableHead>Vehicle</TableHead>
                                        <TableHead>Title</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Cost</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {maintenanceRecords.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                                No maintenance records found. Add your first record to get started.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        maintenanceRecords.data.map((record) => (
                                            <TableRow key={record.id}>
                                                <TableCell className="font-medium">{record.maintenance_number}</TableCell>
                                                <TableCell>{record.vehicle?.name || '-'}</TableCell>
                                                <TableCell>{record.title}</TableCell>
                                                <TableCell className="capitalize">{record.type?.replace('_', ' ')}</TableCell>
                                                <TableCell>
                                                    {record.completed_date 
                                                        ? new Date(record.completed_date).toLocaleDateString()
                                                        : record.scheduled_date 
                                                        ? new Date(record.scheduled_date).toLocaleDateString()
                                                        : '-'}
                                                </TableCell>
                                                <TableCell className="font-semibold">
                                                    {record.cost} {record.currency}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 text-xs rounded ${
                                                        record.status === 'completed' 
                                                            ? 'bg-green-100 text-green-800'
                                                            : record.status === 'in_progress'
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {record.status}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/vehicle-maintenance/${record.id}`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/vehicle-maintenance/${record.id}/edit`}>
                                                            <Button variant="ghost" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon"
                                                            onClick={() => handleDelete(record.id)}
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
                        </CardContent>
                    </Card>
                </div>
            )}
        </AuthenticatedLayout>
    );
}

